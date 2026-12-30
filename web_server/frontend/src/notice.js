/**
 * notice.js
 * Cloudflare and Google Analytics with the opt-out banner, for every page
 * (templates/_analytics.html says how it behaves). The neutral file name keeps
 * adblock lists from blocking the banner. A classic deferred script, so it
 * must stay free of imports.
 */
(function () {
  'use strict';

  if (window.__epitakaAnalyticsInit) return;
  window.__epitakaAnalyticsInit = true;

  // ── Configuration ─────────────────────────────────────────────
  var CONSENT_KEY = 'epika_cookie_consent';
  var CONSENT_VERSION = 2;
  var GA_ID = 'G-7NQWX1DCC2';
  var CF_TOKEN = '7d067193249842608d07fb6a3e6872f0';
  var CF_BEACON = 'https://static.cloudflareinsights.com/beacon.min.js';

  // ── Consent storage ──────────────────────────────────────────
  function readConsent() {
    try {
      var raw = localStorage.getItem(CONSENT_KEY);
      var value = raw ? JSON.parse(raw) : null;
      return value && typeof value === 'object' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function saveConsent(analytics) {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({
        analytics: analytics,
        timestamp: Date.now(),
        version: CONSENT_VERSION
      }));
    } catch (e) {
      // Storage unavailable — the choice still applies to this page.
    }
  }

  // Only an explicit reject opts out; a missing/malformed record keeps the
  // default-on behaviour.
  function analyticsAllowed(consent) {
    if (!consent) return true;
    return consent.analytics !== false && consent.analytics !== 'false';
  }

  // ── Cloudflare Web Analytics ─────────────────────────────────
  function loadCloudflare() {
    if (document.getElementById('cf-beacon')) return;
    var script = document.createElement('script');
    script.id = 'cf-beacon';
    script.type = 'module';
    script.src = CF_BEACON;
    script.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
    document.head.appendChild(script);
  }

  function stopCloudflare() {
    var script = document.getElementById('cf-beacon');
    if (script) script.remove();
  }

  // ── Google Analytics ─────────────────────────────────────────
  function loadGoogleAnalytics() {
    if (document.getElementById('ga-script')) return;

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    window['ga-disable-' + GA_ID] = false;

    gtag('js', new Date());
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied'
    });

    var script = document.createElement('script');
    script.id = 'ga-script';
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    script.onload = function () {
      try {
        gtag('config', GA_ID, {
          anonymize_ip: true,
          cookie_flags: 'SameSite=None;Secure'
        });
      } catch (e) { /* tracking must never break the page */ }
    };
    script.onerror = function () { script.remove(); };
    document.head.appendChild(script);
  }

  function stopGoogleAnalytics() {
    window['ga-disable-' + GA_ID] = true;

    if (window.gtag) {
      try {
        window.gtag('consent', 'update', {
          analytics_storage: 'denied',
          ad_storage: 'denied'
        });
      } catch (e) { /* ignore */ }
    }

    var script = document.getElementById('ga-script');
    if (script) script.remove();
    clearGoogleAnalyticsCookies();
  }

  function clearGoogleAnalyticsCookies() {
    var cookies = document.cookie ? document.cookie.split(';') : [];
    var host = location.hostname;
    var domains = ['', host, '.' + host];
    var labels = host.split('.');
    if (labels.length > 2) {
      var parent = labels.slice(-2).join('.');
      domains.push(parent, '.' + parent);
    }

    for (var i = 0; i < cookies.length; i++) {
      var name = cookies[i].split('=')[0].trim();
      if (name !== '_ga' && name.indexOf('_ga_') !== 0) continue;
      for (var j = 0; j < domains.length; j++) {
        document.cookie = name + '=; Max-Age=0; path=/' +
          (domains[j] ? '; domain=' + domains[j] : '');
      }
    }
  }

  // ── Banner ───────────────────────────────────────────────────
  var BANNER_HTML = [
    '<div class="cc-banner">',
    '  <div class="cc-body">',
    '    <div class="cc-title">Privacy &amp; Cookies</div>',
    '    <div class="cc-text">',
    '      We use Cloudflare Web Analytics (cookieless) and Google Analytics',
    '      to understand how visitors use this site. Analytics is on by',
    '      default; choose Reject to turn it off. No personally identifiable',
    '      information is collected.',
    '      <a href="/privacy">Read our privacy policy</a>.',
    '    </div>',
    '  </div>',
    '  <div class="cc-settings" id="cc-settings">',
    '    <div class="cc-setting-row">',
    '      <div>',
    '        <div class="cc-setting-label">Analytics</div>',
    '        <div class="cc-setting-desc">Cloudflare Web Analytics &amp; Google Analytics</div>',
    '      </div>',
    '      <label class="cc-toggle">',
    '        <input type="checkbox" id="cc-analytics-toggle" checked>',
    '        <span class="cc-toggle-slider"></span>',
    '      </label>',
    '    </div>',
    '  </div>',
    '  <div class="cc-actions">',
    '    <button type="button" class="cc-btn cc-btn-accept" id="cc-accept">Accept</button>',
    '    <button type="button" class="cc-btn cc-btn-reject" id="cc-reject">Reject</button>',
    '    <button type="button" class="cc-btn cc-btn-settings" id="cc-settings-btn">Settings</button>',
    '  </div>',
    '</div>'
  ].join('\n');

  // The styles are fetched only by visitors who are asked.
  var CSS_URL = document.currentScript.dataset.css;

  function showBanner() {
    if (document.querySelector('.cc-overlay')) return;

    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = CSS_URL;
    css.onload = css.onerror = buildBanner;
    document.head.appendChild(css);
  }

  function buildBanner() {

    var overlay = document.createElement('div');
    overlay.className = 'cc-overlay';
    overlay.setAttribute('role', 'region');
    overlay.setAttribute('aria-label', 'Cookie consent');
    overlay.innerHTML = BANNER_HTML;
    document.body.appendChild(overlay);

    var toggle = overlay.querySelector('#cc-analytics-toggle');
    var settings = overlay.querySelector('#cc-settings');
    var settingsBtn = overlay.querySelector('#cc-settings-btn');

    function closeBanner() {
      overlay.classList.add('removing');
      window.setTimeout(function () { overlay.remove(); }, 150);
    }

    function applyChoice(analytics) {
      saveConsent(analytics);
      if (!analytics) {
        stopCloudflare();
        stopGoogleAnalytics();
      }
      closeBanner();
    }

    overlay.querySelector('#cc-accept').addEventListener('click', function () {
      applyChoice(!!(toggle && toggle.checked));
    });

    // Reject is the cancel path: remember it and stop both trackers.
    overlay.querySelector('#cc-reject').addEventListener('click', function () {
      applyChoice(false);
    });

    settingsBtn.addEventListener('click', function () {
      var isOpen = settings.classList.toggle('open');
      settingsBtn.textContent = isOpen ? 'Hide settings' : 'Settings';
    });

    // Escape inside the banner is treated as Reject. Elsewhere on the page it
    // belongs to the search palette, the sidebar and the dialogs.
    overlay.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') applyChoice(false);
    });
  }

  // ── Boot ─────────────────────────────────────────────────────
  var consent = readConsent();

  if (analyticsAllowed(consent)) {
    loadCloudflare();
    loadGoogleAnalytics();
  }

  if (!consent) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner, { once: true });
    } else {
      showBanner();
    }
  }
})();
