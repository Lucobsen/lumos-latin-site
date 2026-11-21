/* Colour picker for the preview only (python tools/build_prototype.py --switches).
   Amin, 21 Nov 2026: "numbers at the bottom of the screen, so that regardless of how I scroll, the numbers always stay there",
   no colour names, 10 options each, small, and the browser remembers the last pick (localStorage, so a refresh or a visit
   tomorrow opens on it). Option 1 of each row is the colour the site has now.
   Later the same day: "a code field, so I can also just put my code of the color and it's going to show that one".
   Each row has a small box for a colour code (#7a4fd0 or 7a4fd0); the box shows the code of the number picked. */
(function () {
  var root = document.documentElement;
  /* buttons: [colour, hover, text]; every one is 4.5:1 or better with its text */
  var BTN = [
    ['#cf2c98', '#b72486', '#fff'], ['#9835b6', '#842e9e', '#fff'], ['#b0306a', '#962858', '#fff'],
    ['#c0476c', '#a63a5b', '#fff'], ['#6d4fc2', '#5b40a8', '#fff'], ['#16756f', '#11605b', '#fff'],
    ['#a8487f', '#8f3d6c', '#fff'], ['#5b5fc7', '#4b4fb0', '#fff'], ['#f9d3e6', '#f4bfd9', '#141414'],
    ['#ffdb6e', '#ffd04a', '#141414']
  ];
  /* Next up: [background, edge, hover, tag, tag text, text]; option 1 = the button colour, as now */
  var NU = [
    null,
    ['#ffdb6e', '#e9bf45', '#ffd04a', '#fff', '#141414', '#141414'],
    ['#fde1ee', '#f2b3d1', '#fbd0e4', '#cf2c98', '#fff', '#141414'],
    ['#efe4f8', '#d6bdec', '#e6d6f4', '#9835b6', '#fff', '#141414'],
    ['#dcf3ea', '#a9dcc8', '#cdeee1', '#16756f', '#fff', '#141414'],
    ['#ffe6d5', '#f5c4a3', '#ffdac2', '#c0476c', '#fff', '#141414'],
    ['#fff', 'var(--btn)', '#fafafa', 'var(--btn)', 'var(--btn-ink, #fff)', '#141414'],
    ['#fff6dc', '#f0d98a', '#ffefc2', '#a8487f', '#fff', '#141414'],
    ['#e3eefc', '#b9cff0', '#d5e5fa', '#3f6fb5', '#fff', '#141414'],
    ['#6d4fc2', '#6d4fc2', '#5b40a8', '#fff', '#141414', '#fff']
  ];

  /* colour helpers for a typed code: a darker shade for hover and edge, and black or white text, whichever reads better */
  function hex(v) {
    v = String(v || '').trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(v)) v = v.replace(/./g, '$&$&');
    return /^[0-9a-f]{6}$/i.test(v) ? '#' + v.toLowerCase() : null;
  }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function shade(h, f) {
    return '#' + rgb(h).map(function (c) { return ('0' + Math.round(c * (1 - f)).toString(16)).slice(-2); }).join('');
  }
  function lum(h) {
    var c = rgb(h).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function ink(h) { return (1.05 / (lum(h) + 0.05)) >= ((lum(h) + 0.05) / (0.007 + 0.05)) ? '#fff' : '#141414'; }

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function setVars(names, vals) { names.forEach(function (p, j) { root.style.setProperty(p, vals[j]); }); }

  function setBtn(c) { setVars(['--btn', '--btn-hover', '--btn-ink'], c); }
  function setNu(c) {
    if (!c) { root.setAttribute('data-nu', 'Same'); return; }
    root.setAttribute('data-nu', 'Pick');
    setVars(['--nu-bg', '--nu-line', '--nu-hover', '--nu-tag', '--nu-tag-ink', '--nu-ink'], c);
  }
  function btnFromCode(h) { return [h, shade(h, 0.12), ink(h)]; }
  function nuFromCode(h) {
    var t = ink(h), light = t !== '#fff';
    /* a light background gets the button colour as its tag; a deep one gets a white tag with black text */
    return [h, light ? shade(h, 0.15) : h, shade(h, 0.07), light ? 'var(--btn)' : '#fff', light ? 'var(--btn-ink, #fff)' : '#141414', t];
  }

  var rows = [
    { label: 'Buttons', key: 'lumos-pick-btn', list: BTN, set: setBtn, fromCode: btnFromCode, code: function (i) { return BTN[i][0]; } },
    { label: 'Next up', key: 'lumos-pick-nu', list: NU, set: setNu, fromCode: nuFromCode,
      code: function (i) { return NU[i] ? NU[i][0] : ''; } }
  ];
  var bar = document.createElement('div');
  bar.className = 'cpick';
  bar.setAttribute('translate', 'no');
  rows.forEach(function (r) {
    var saved = get(r.key), cur = parseInt(saved, 10), custom = hex(saved && saved.charAt(0) === '#' ? saved : null);
    if (custom) cur = -1; else if (!(cur >= 0 && cur < r.list.length)) cur = 0;
    var row = document.createElement('div');
    row.className = 'cpick-row';
    var html = '<span>' + r.label + '</span><input type="text" maxlength="7" spellcheck="false" autocomplete="off" placeholder="#code" aria-label="'
      + r.label + ' colour code"><div>';
    for (var i = 0; i < r.list.length; i++) html += '<button type="button" data-i="' + i + '">' + (i + 1) + '</button>';
    html += '</div>';
    row.innerHTML = html;
    var box = row.querySelector('input');
    function mark(i) { row.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', +x.getAttribute('data-i') === i); }); }
    function pick(i) { r.set(r.list[i]); mark(i); box.value = r.code(i); box.classList.remove('on', 'bad'); }
    function useCode(h) { r.set(r.fromCode(h)); mark(-1); box.value = h; box.classList.add('on'); box.classList.remove('bad'); }
    if (custom) useCode(custom); else pick(cur);
    row.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]');
      if (!b) return;
      var i = +b.getAttribute('data-i');
      pick(i); put(r.key, String(i));
    });
    /* the colour shows as soon as the code is complete; Enter or leaving the box also tries it */
    function tryCode(final) {
      var h = hex(box.value);
      if (h) { useCode(h); put(r.key, h); }
      else if (final && box.value.trim()) box.classList.add('bad');
    }
    box.addEventListener('input', function () { box.classList.remove('bad'); if (/^#?([0-9a-f]{6})$/i.test(box.value.trim())) tryCode(); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tryCode(true); } });
    box.addEventListener('change', function () { tryCode(true); });
    bar.appendChild(row);
  });
  document.body.appendChild(bar);
  document.body.classList.add('has-cpick');
})();
