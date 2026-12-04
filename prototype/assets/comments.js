/* Review comments for Lumos Latin. Always on, on every page, for every visitor, while the
   site is in review. Remove this script from the pages (tools/build_prototype.py) before launch.
   Every comment is sent to /api/comments/ the moment it is written, which saves it online
   (Vercel Blob). The browser copy (localStorage) is only a cache: a comment that failed to
   send is sent again on the next page load. */
(function () {
  var KEY = 'lumos-feedback';
  var API_URL = '/api/comments/';
  var picking = false, hoverEl = null, openBox = null;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }

  function api(body) {
    return fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r; });
  }
  function upload(c) {
    return api({ action: 'save', comment: c }).then(function () {
      save(load().map(function (x) { if (x.id === c.id) x.synced = true; return x; }));
    }).catch(function () {});
  }
  function syncAll() { load().forEach(function (c) { if (!c.synced) upload(c); }); }
  // A comment that was sent before but is gone online has been resolved: drop it here too.
  function pruneResolved() {
    return fetch(API_URL, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (online) {
        if (!Array.isArray(online)) return;
        var ids = {}; online.forEach(function (c) { ids[c.id] = 1; });
        var list = load(), kept = list.filter(function (c) { return !c.synced || ids[c.id]; });
        if (kept.length !== list.length) { save(kept); drawPins(); }
      }).catch(function () {});
  }

  var css = document.createElement('style');
  css.textContent =
    '.fb-fab{position:fixed;right:16px;bottom:16px;z-index:9000;display:flex;align-items:center;gap:8px;' +
    'background:#fff;color:#141414;border:1.5px solid #141414;border-radius:8px;padding:10px 16px;font:700 15px/1 var(--body);' +
    'box-shadow:0 6px 20px rgba(0,0,0,.15);cursor:pointer}' +
    '.fb-fab:hover{background:#fffaea}' +
    '.fb-fab.is-on{background:#ffe58f}' +
    '.fb-copy{position:fixed;right:16px;bottom:68px;z-index:9000;background:#fff;color:#141414;border:1px solid #e6e4df;' +
    'border-radius:7px;padding:8px 12px;font:600 13px/1.2 var(--body);cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.1)}' +
    '.fb-copy:hover{border-color:#141414}' +
    '.fb-hint{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9000;background:#ffe58f;color:#141414;' +
    'border:1px solid #141414;padding:10px 16px;border-radius:8px;font:600 14px/1.3 var(--body);display:none;max-width:calc(100% - 32px);text-align:center}' +
    '.fb-picking .fb-hint{display:block}.fb-picking,.fb-picking *{cursor:crosshair!important}' +
    '.fb-hover{outline:2px dashed var(--pink,#cf2c98)!important;outline-offset:4px}' +
    '.fb-pin{position:absolute;z-index:8999;width:30px;height:30px;margin:-30px 0 0 0;border-radius:50% 50% 50% 4px;' +
    'background:var(--pink,#cf2c98);color:#fff;font:700 14px/1 var(--body);display:flex;align-items:center;justify-content:center;' +
    'border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.2);cursor:pointer;padding:0}' +
    '.fb-pin.is-done{background:#9a958c}' +
    '.fb-box{position:absolute;z-index:9001;width:290px;background:#fff;border:1px solid #e6e4df;border-radius:8px;padding:14px;' +
    'box-shadow:0 18px 50px rgba(0,0,0,.16);font:14px/1.5 var(--body);color:#141414;text-align:left}' +
    '.fb-box small{display:block;color:#4e4b46;margin-bottom:8px;font-size:13px}' +
    '.fb-box textarea{width:100%;min-height:80px;border:1px solid #e6e4df;border-radius:6px;padding:8px 10px;' +
    'font:inherit;color:#141414;background:#fff;resize:vertical;box-sizing:border-box}' +
    '.fb-box textarea:focus{outline:2px solid #ffe58f;border-color:#141414}' +
    '.fb-row{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px}' +
    '.fb-row button{border:0;border-radius:6px;padding:8px 14px;font:600 14px/1.2 var(--body);cursor:pointer}' +
    '.fb-send{background:var(--pink,#cf2c98);color:#fff}.fb-send:hover{background:var(--pink-hover,#b72486)}' +
    '.fb-ghost{background:#fff;color:#141414;border:1px solid #e6e4df!important}.fb-ghost:hover{border-color:#141414!important}' +
    '.fb-err{color:#b0373f;font-size:13px;margin-top:6px;display:none}' +
    '.fb-text{white-space:pre-wrap;margin:0}';
  document.head.appendChild(css);

  var FAB_LABEL = '<span aria-hidden="true">💬</span> Add a comment';
  var fab = document.createElement('button');
  fab.className = 'fb-fab';
  fab.type = 'button';
  fab.setAttribute('translate', 'no');
  fab.innerHTML = FAB_LABEL;
  var hint = document.createElement('div');
  hint.className = 'fb-hint';
  hint.textContent = 'Click the part of the page you want to comment on';
  var copy = document.createElement('button');
  copy.className = 'fb-copy';
  copy.type = 'button';
  copy.setAttribute('translate', 'no');
  document.body.appendChild(fab);
  document.body.appendChild(copy);
  document.body.appendChild(hint);

  // On phones the page has a fixed booking bar at the bottom (.mobile-cta): sit above it.
  function placeButtons() {
    var cta = document.querySelector('.mobile-cta'), lift = 0;
    if (cta && cta.children.length) {
      var s = getComputedStyle(cta);
      if (s.display !== 'none' && s.position === 'fixed') lift = cta.offsetHeight;
    }
    fab.style.bottom = (16 + lift) + 'px';
    copy.style.bottom = (68 + lift) + 'px';
  }

  copy.addEventListener('click', function () {
    var lines = load().map(function (c, i) {
      return (i + 1) + '. ' + (c.design ? c.design + ', ' : '') + (c.device ? c.device + ', ' : '') + 'page ' + c.page + ', on ' + c.element + ' [' + c.selector + '] (' + c.screen + ')\n   ' + c.text;
    });
    var text = 'Comments on the site\n\n' + lines.join('\n\n');
    var done = function () { copy.textContent = 'Copied. Paste it in a message'; setTimeout(drawPins, 2500); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { prompt('Copy this:', text); });
    else prompt('Copy this:', text);
  });

  function isOurs(el) { return el.closest && el.closest('.fb-fab,.fb-copy,.fb-box,.fb-pin,.fb-hint,.vary-bar'); }

  function selectorFor(el) {
    var parts = [];
    while (el && el.nodeType === 1 && el !== document.body) {
      if (el.id) { parts.unshift('#' + el.id); break; }
      var i = 1, s = el;
      while ((s = s.previousElementSibling)) if (s.tagName === el.tagName) i++;
      parts.unshift(el.tagName.toLowerCase() + ':nth-of-type(' + i + ')');
      el = el.parentElement;
    }
    return parts.join(' > ');
  }

  function describe(el) {
    var t = (el.innerText || el.getAttribute('aria-label') || el.alt || '').trim().replace(/\s+/g, ' ');
    return t ? '"' + (t.length > 60 ? t.slice(0, 60) + '…' : t) + '"' : el.tagName.toLowerCase();
  }

  function setPicking(on) {
    picking = on;
    document.documentElement.classList.toggle('fb-picking', on);
    fab.classList.toggle('is-on', on);
    fab.innerHTML = on ? 'Cancel' : FAB_LABEL;
    if (!on && hoverEl) { hoverEl.classList.remove('fb-hover'); hoverEl = null; }
  }

  fab.addEventListener('click', function () { closeBox(); setPicking(!picking); });

  document.addEventListener('mouseover', function (e) {
    if (!picking || isOurs(e.target)) return;
    if (hoverEl) hoverEl.classList.remove('fb-hover');
    hoverEl = e.target; hoverEl.classList.add('fb-hover');
  });

  document.addEventListener('click', function (e) {
    if (!picking || isOurs(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    var el = e.target, r = el.getBoundingClientRect();
    var draft = {
      page: location.pathname,
      device: innerWidth < 700 ? 'phone' : 'desktop',
      selector: selectorFor(el),
      element: describe(el),
      fx: (e.clientX - r.left) / Math.max(r.width, 1),
      fy: (e.clientY - r.top) / Math.max(r.height, 1),
      x: e.pageX, y: e.pageY,
      screen: innerWidth + 'x' + innerHeight
    };
    setPicking(false);
    showDraft(draft);
  }, true);

  function closeBox() { if (openBox) { openBox.remove(); openBox = null; } }

  function placeBox(box, x, y) {
    var left = Math.min(x + 18, scrollX + innerWidth - 310);
    box.style.left = Math.max(scrollX + 10, left) + 'px';
    box.style.top = (y - 10) + 'px';
    document.body.appendChild(box);
    openBox = box;
  }

  function showDraft(d) {
    closeBox();
    var box = document.createElement('div');
    box.className = 'fb-box';
    box.setAttribute('translate', 'no');
    box.innerHTML = '<small>Comment on: ' + escapeHtml(d.element) + '</small>' +
      '<textarea placeholder="What would you change here?"></textarea>' +
      '<div class="fb-err">Write a comment first</div>' +
      '<div class="fb-row"><button type="button" class="fb-ghost">Cancel</button>' +
      '<button type="button" class="fb-send">Send</button></div>';
    placeBox(box, d.x, d.y);
    var ta = box.querySelector('textarea'), err = box.querySelector('.fb-err');
    ta.focus();
    ta.addEventListener('input', function () { err.style.display = 'none'; });
    box.querySelector('.fb-ghost').onclick = closeBox;
    box.querySelector('.fb-send').onclick = function () {
      var text = ta.value.trim();
      if (!text) { err.style.display = 'block'; ta.focus(); return; }
      var list = load();
      d.id = Date.now(); d.text = text; d.time = new Date().toISOString(); d.done = false;
      list.push(d); save(list);
      closeBox(); drawPins(); upload(d);
    };
  }

  function showComment(c, n) {
    closeBox();
    var box = document.createElement('div');
    box.className = 'fb-box';
    box.setAttribute('translate', 'no');
    box.innerHTML = '<small>#' + n + ' on ' + escapeHtml(c.element) + ((c.design || c.device) ? ' (' + [c.design, c.device].filter(Boolean).map(function (v) { return escapeHtml(v); }).join(', ') + ')' : '') + (c.done ? ' · done' : '') + '</small>' +
      '<p class="fb-text">' + escapeHtml(c.text) + '</p>' +
      '<div class="fb-row"><button type="button" class="fb-ghost">Delete</button>' +
      '<button type="button" class="fb-send">Close</button></div>';
    var p = pinPos(c);
    placeBox(box, p.x, p.y);
    box.querySelector('.fb-send').onclick = closeBox;
    box.querySelector('.fb-ghost').onclick = function () {
      save(load().filter(function (x) { return x.id !== c.id; }));
      closeBox(); drawPins(); api({ action: 'delete', id: c.id }).catch(function () {});
    };
  }

  function pinPos(c) {
    var el = null;
    try { el = document.querySelector(c.selector); } catch (e) {}
    if (el && el.getClientRects().length) {
      var r = el.getBoundingClientRect();
      return { x: r.left + scrollX + c.fx * r.width, y: r.top + scrollY + c.fy * r.height };
    }
    return { x: c.x, y: c.y };
  }

  function drawPins() {
    placeButtons();
    document.querySelectorAll('.fb-pin').forEach(function (p) { p.remove(); });
    var n = load().length;
    copy.style.display = n ? 'block' : 'none';
    copy.textContent = 'Copy all comments (' + n + ')';
    load().filter(function (c) { return c.page === location.pathname; }).forEach(function (c, i) {
      var pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'fb-pin' + (c.done ? ' is-done' : '');
      pin.textContent = i + 1;
      pin.setAttribute('aria-label', 'Comment ' + (i + 1));
      var p = pinPos(c);
      pin.style.left = p.x + 'px'; pin.style.top = p.y + 'px';
      pin.onclick = function (e) { e.stopPropagation(); showComment(c, i + 1); };
      document.body.appendChild(pin);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
    });
  }

  addEventListener('resize', drawPins);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { setPicking(false); closeBox(); } });
  addEventListener('load', drawPins);
  drawPins();
  pruneResolved().then(syncAll);

  window.LUMOS_FEEDBACK = { list: load, clear: function () { save([]); drawPins(); } };
})();
