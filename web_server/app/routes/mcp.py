"""Public MCP (Model Context Protocol) server over Streamable HTTP.

Endpoint: ``POST /mcp`` — stateless JSON-RPC 2.0, compatible with ChatGPT
custom connectors, Claude, Gemini CLI, Cursor, VS Code, and any MCP client
that supports Streamable HTTP.

Human visitors who open ``https://epitaka.org/mcp`` in a browser get a setup
guide instead of the JSON-RPC endpoint (detected by ``Accept: text/html``).
"""
from __future__ import annotations

import base64
import json
import uuid
from urllib.parse import quote, urlencode

from flask import Blueprint, Response, jsonify, render_template, request

from ..services.mcp_tools import TOOLS, ToolError, run_tool, serialize_result
from ..utils import seo
from ..utils.assets import get_asset_version

bp = Blueprint("mcp", __name__)

PROTOCOL_VERSION = "2025-06-18"
SUPPORTED_VERSIONS = {"2024-11-05", "2025-03-26", "2025-06-18"}
SERVER_NAME = "epitaka"
SERVER_TITLE = "E-Piṭaka"
SERVER_VERSION = "1.1.0"  # keep in step with /server.json
MAX_BODY_BYTES = 256 * 1024
SERVER_INSTRUCTIONS = (
    "Use the read tools to browse the Tipitaka, its translations, dictionary "
    "and commentaries. Keep responses compact: pass a small limit and use the "
    "offset/para_start pagination fields (has_more, next_offset, "
    "next_para_start) to fetch more only when needed. While reading a "
    "translation, if you notice a clear mistake or outdated wording, you may "
    "call submit_translation_suggestion with the corrected full-line "
    "translation. Submissions are pending human review and do not change the "
    "live translation; never claim a suggestion has been applied."
)


def _apply_cors(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = (
        "Content-Type, Authorization, Mcp-Session-Id, Last-Event-ID, "
        "MCP-Protocol-Version"
    )
    response.headers["Access-Control-Expose-Headers"] = "Mcp-Session-Id"
    return response


def _json(payload, status: int = 200, headers: dict | None = None) -> Response:
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    response = Response(body, status=status, mimetype="application/json")
    response.headers["Cache-Control"] = "no-store"
    for key, value in (headers or {}).items():
        response.headers[key] = value
    return _apply_cors(response)


def _rpc_ok(msg_id, result: dict) -> dict:
    return {"jsonrpc": "2.0", "id": msg_id, "result": result}


def _rpc_error(msg_id, code: int, message: str) -> dict:
    return {
        "jsonrpc": "2.0",
        "id": msg_id,
        "error": {"code": code, "message": message},
    }


def _install_links(endpoint: str) -> dict:
    """One-click install URLs for the clients that support them."""
    cursor_config = base64.b64encode(
        json.dumps({"url": endpoint}).encode("utf-8")
    ).decode("ascii")
    vscode_config = json.dumps(
        {"name": SERVER_NAME, "type": "http", "url": endpoint},
        separators=(",", ":"),
    )
    return {
        # https://claude.com/docs/connectors/building/directory-vs-custom
        "claude": "https://claude.ai/customize/connectors?" + urlencode({
            "modal": "add-custom-connector",
            "connectorName": SERVER_TITLE,
            "connectorUrl": endpoint,
        }),
        # https://cursor.com/docs/mcp/install-links
        "cursor": "https://cursor.com/en/install-mcp?" + urlencode({
            "name": SERVER_NAME,
            "config": cursor_config,
        }),
        "vscode": "https://vscode.dev/redirect?url="
        + quote("vscode:mcp/install?" + quote(vscode_config, safe=""), safe=""),
    }


def _new_session_id() -> str:
    return str(uuid.uuid4())


def _dispatch(msg: dict) -> tuple[dict | None, dict]:
    """Handle one JSON-RPC message. Returns (response_body_or_None, headers)."""
    msg_id = msg.get("id")
    method = msg.get("method") or ""

    # Notifications need no reply.
    if isinstance(method, str) and method.startswith("notifications/"):
        return None, {}
    if "id" not in msg and isinstance(method, str) and method:
        # Any other JSON-RPC notification.
        return None, {}

    if msg.get("jsonrpc") != "2.0" or not method:
        return _rpc_error(msg_id, -32600, "Invalid Request"), {}

    params = msg.get("params")
    if not isinstance(params, dict):
        params = {}

    try:
        if method == "initialize":
            requested = params.get("protocolVersion")
            version = (
                requested if requested in SUPPORTED_VERSIONS else PROTOCOL_VERSION
            )
            session_id = _new_session_id()
            return (
                _rpc_ok(
                    msg_id,
                    {
                        "protocolVersion": version,
                        "capabilities": {"tools": {"listChanged": False}},
                        "serverInfo": {
                            "name": SERVER_NAME,
                            "title": SERVER_TITLE,
                            "version": SERVER_VERSION,
                            "websiteUrl": seo.absolute("/mcp"),
                            "icons": [
                                {
                                    "src": seo.absolute("/static/icon.png"),
                                    "mimeType": "image/png",
                                    "sizes": ["512x512"],
                                }
                            ],
                        },
                        "instructions": SERVER_INSTRUCTIONS,
                    },
                ),
                {"Mcp-Session-Id": session_id},
            )

        if method == "ping":
            return _rpc_ok(msg_id, {}), {}

        if method == "tools/list":
            return _rpc_ok(msg_id, {"tools": TOOLS}), {}

        if method == "tools/call":
            name = params.get("name") or ""
            args = params.get("arguments")
            if not isinstance(args, dict):
                args = {}
            try:
                result = run_tool(name, args)
                text = serialize_result(result)
                return (
                    _rpc_ok(
                        msg_id,
                        {
                            "content": [{"type": "text", "text": text}],
                            "isError": False,
                        },
                    ),
                    {},
                )
            except ToolError as exc:
                return (
                    _rpc_ok(
                        msg_id,
                        {
                            "content": [{"type": "text", "text": f"Error: {exc}"}],
                            "isError": True,
                        },
                    ),
                    {},
                )
            except Exception as exc:  # pragma: no cover - defensive
                try:
                    request.environ.setdefault("wsgi.errors", None)
                except Exception:
                    pass
                return (
                    _rpc_ok(
                        msg_id,
                        {
                            "content": [
                                {
                                    "type": "text",
                                    "text": f"Tool error: {type(exc).__name__}: {exc}",
                                }
                            ],
                            "isError": True,
                        },
                    ),
                    {},
                )

        if method == "resources/list":
            return _rpc_ok(msg_id, {"resources": []}), {}

        if method == "prompts/list":
            return _rpc_ok(msg_id, {"prompts": []}), {}

        return _rpc_error(msg_id, -32601, f"Method not found: {method}"), {}
    except Exception as exc:  # pragma: no cover - defensive
        return _rpc_error(msg_id, -32603, f"Internal error: {exc}"), {}


@bp.route("/mcp", methods=["GET", "POST", "DELETE", "OPTIONS"], strict_slashes=False)
def mcp_endpoint():
    if request.method == "OPTIONS":
        response = Response(status=204)
        return _apply_cors(response)

    if request.method == "DELETE":
        response = Response(status=204)
        return _apply_cors(response)

    if request.method == "GET":
        accept = request.headers.get("Accept", "")
        if "text/html" in accept:
            endpoint = seo.absolute("/mcp")
            html = render_template(
                "mcp.html",
                base_url=seo.site_base(),
                site_url=seo.site_base(),
                home_url=seo.absolute("/en/"),
                page_url=seo.absolute("/mcp"),
                endpoint=endpoint,
                install=_install_links(endpoint),
                tools=TOOLS,
                lang="en",
                v=get_asset_version(),
            )
            response = Response(html, mimetype="text/html")
            # The same URL answers browsers (HTML) and MCP clients (405/JSON).
            # Cloudflare ignores Vary: Accept, so a shared cache would hand
            # this page to MCP clients that open a GET stream. Keep it private.
            response.headers["Cache-Control"] = "private, no-store"
            response.headers["Vary"] = "Accept"
            return response
        # Streamable HTTP servers that do not open a GET SSE stream must
        # answer 405; clients then use POST only.
        return _json(
            {
                "error": "SSE stream not supported. POST JSON-RPC to /mcp "
                         "(Streamable HTTP).",
            },
            status=405,
            headers={"Allow": "POST, DELETE, OPTIONS"},
        )

    # POST
    raw = request.get_data(cache=False)
    if len(raw) > MAX_BODY_BYTES:
        return _json(
            _rpc_error(None, -32700, "Request body too large"),
            status=413,
        )
    try:
        decoded = json.loads(raw.decode("utf-8") if raw else "{}")
    except (ValueError, UnicodeDecodeError):
        return _json(_rpc_error(None, -32700, "Parse error"))

    if isinstance(decoded, list):
        responses = []
        extra_headers: dict = {}
        for item in decoded:
            if not isinstance(item, dict):
                responses.append(_rpc_error(None, -32600, "Invalid Request"))
                continue
            body, headers = _dispatch(item)
            if body is not None:
                responses.append(body)
            extra_headers.update(headers)
        if not responses:
            response = Response(status=202)
            for k, v in extra_headers.items():
                response.headers[k] = v
            return _apply_cors(response)
        return _json(responses, headers=extra_headers)

    if not isinstance(decoded, dict):
        return _json(_rpc_error(None, -32600, "Invalid Request"))

    body, headers = _dispatch(decoded)
    if body is None:
        response = Response(status=202)
        for k, v in headers.items():
            response.headers[k] = v
        return _apply_cors(response)
    return _json(body, headers=headers)


@bp.route("/mcp/health")
def mcp_health():
    return jsonify({
        "status": "ok",
        "server": SERVER_NAME,
        "version": SERVER_VERSION,
        "protocol": PROTOCOL_VERSION,
        "transport": "streamable-http",
        "endpoint": "/mcp",
        "tools": len(TOOLS),
    })


@bp.route("/mcp/info")
def mcp_info():
    return jsonify({
        "name": SERVER_NAME,
        "version": SERVER_VERSION,
        "protocol": PROTOCOL_VERSION,
        "transport": "streamable-http",
        "endpoint": seo.absolute("/mcp"),
        "tools": [tool["name"] for tool in TOOLS],
    })
