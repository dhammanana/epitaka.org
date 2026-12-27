# Listing the MCP server in public directories

Everything needed to list `https://epitaka.org/mcp`. Do the steps in order: each
directory reads the live server, so deploy first.

## 1. Deploy and check

1. Deploy, and restart gunicorn.
2. In Cloudflare, add a Cache Rule: if the URI path starts with `/mcp`, bypass
   the cache. Without it, AI clients that open a stream on `/mcp` can be given
   the cached web page.
3. Purge `/mcp`, `/mcp/info` and `/llms.txt` from the Cloudflare cache. Old
   copies still show `http://` addresses.
4. Check:

```bash
# must print 405, not 200
curl -s -o /dev/null -w '%{http_code}\n' -H 'Accept: text/event-stream' https://epitaka.org/mcp

# must print 13
curl -s https://epitaka.org/mcp -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | grep -o '"readOnlyHint"' | wc -l
```

## 2. Official MCP Registry

Some other directories copy from this one, so it comes first. Run from the repo
root, signed in to GitHub as `dhammanana`:

```bash
brew install mcp-publisher
mcp-publisher validate
mcp-publisher login github
mcp-publisher publish
```

Raise `version` in `server.json` and `SERVER_VERSION` in
`web_server/app/routes/mcp.py` together before publishing again.

## 3. Claude Connectors Directory

Submit at <https://claude.ai/directory/manage>: **Submit new**, then **MCP
connector**. It needs a paid Claude plan. First add the connector to your own
Claude and try every tool, because the form asks you to confirm that.

| Field | Text |
|---|---|
| Server URL | `https://epitaka.org/mcp` |
| Name | E-Piṭaka |
| One-liner | Search and read the Pāli Canon with translations, commentaries and a Pāli dictionary. |
| Documentation | `https://epitaka.org/mcp` |
| Privacy policy | `https://epitaka.org/privacy` |
| Support | epitaka.org@gmail.com |
| Icon | `web_server/frontend/src/public/icon.png` |
| Suggested slug (permanent) | `epitaka` |
| Sign-in | None |
| Reads or writes | Both. 12 tools read. One sends a translation correction to a review queue. |
| Data source | Our own server and databases |
| Health data, sponsored content | No |

**Description**

> E-Piṭaka gives Claude direct access to the Tipiṭaka, the Pāli Canon of
> Theravāda Buddhism, in the Chaṭṭha Saṅgāyana (Sixth Council) edition.
>
> Claude can search the canon in Pāli or English, find which suttas deal with a
> subject, and read passages line by line with an English translation. It can
> open the traditional commentaries (Aṭṭhakathā) and sub-commentaries (Ṭīkā) on
> a passage, and look up Pāli words with their grammar and the sentences where
> they occur. Search results link to the passage on epitaka.org.
>
> If Claude notices a translation error, it can send a suggested correction to a
> person for review. Suggestions never change the published text on their own.
>
> The translations are AI-assisted study aids. Free, with no account needed.

**Use cases**

1. Study a teaching: "Explain dependent origination, quoting the suttas."
2. Read with commentary: "What does the commentary add to the first verse of the Dhammapada?"
3. Research a Pāli term: "Compare how sati is used in the Dīgha and Saṃyutta Nikāyas."

**Notes for the reviewer**

> No account is needed. Connect to https://epitaka.org/mcp and call:
>
> - `search_sections` {"query": "dependent origination", "limit": 3}
> - `search_tipitaka` {"query": "ānāpānassati", "limit": 3}
> - `search_tipitaka_batch` {"queries": ["loving-kindness", "mettā"], "limit": 3}
> - `search_by_category` {"queries": ["craving"], "categories": ["sutta"], "nikayas": ["sn"], "limit": 3}
> - `get_section` {"book_id": "D-ii", "para_start": 1348}
> - `get_paragraph_content` {"book_id": "D-ii", "para_start": 1348, "para_end": 1348}
> - `get_paragraph_content_batch` {"ranges": [{"book_id": "D-ii", "para_start": 1348, "para_end": 1348}]}
> - `get_commentaries` {"mula_book_id": "D-ii", "mula_para_id": 1348}
> - `get_dictionary` {"term": "sati", "include_occurrences": false}
> - `get_dictionary_batch` {"terms": ["sīla", "samādhi", "paññā"], "occurrence_limit": 1}
> - `get_headings` {"book_id": "Dhp", "limit": 5}
> - `get_books` {"limit": 3}
> - `submit_translation_suggestion` adds a row to our review queue. Please put
>   "reviewer test" in the note so that we can remove it.

## 4. Other places

- **Glama** (<https://glama.ai/mcp>): imports from the official registry. Check
  that the listing appears, then claim it.
- **mcp.so** and **mcpservers.org**: use the name, one-liner and URL above.
- **awesome-mcp-servers** on GitHub: open a pull request once Glama lists it.
- **PulseMCP**: submissions were paused in 2026. It says it will import from the
  registry when it reopens.
- **ChatGPT**: a separate OpenAI review that needs a verified developer account.
  See <https://developers.openai.com/plugins/deploy/app-review>.
