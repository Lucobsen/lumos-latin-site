/* Colour picker for the preview only (python tools/build_prototype.py --switches).
   Amin, 21 Nov 2026: "numbers at the bottom of the screen, so that regardless of how I scroll, the numbers always stay there",
   no colour names, 10 options each, small, and the browser remembers the last pick (localStorage, so a refresh or a visit
   tomorrow opens on it). Option 1 of each row is the colour the site has now. */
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
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function setBtn(i) {
    var c = BTN[i];
    root.style.setProperty('--btn', c[0]); root.style.setProperty('--btn-hover', c[1]); root.style.setProperty('--btn-ink', c[2]);
  }
  function setNu(i) {
    var c = NU[i];
    if (!c) { root.setAttribute('data-nu', 'Same'); return; }
    root.setAttribute('data-nu', 'Pick');
    ['--nu-bg', '--nu-line', '--nu-hover', '--nu-tag', '--nu-tag-ink', '--nu-ink'].forEach(function (p, j) { root.style.setProperty(p, c[j]); });
  }
  var rows = [['Buttons', 'lumos-pick-btn', BTN, setBtn], ['Next up', 'lumos-pick-nu', NU, setNu]];
  var bar = document.createElement('div');
  bar.className = 'cpick';
  bar.setAttribute('translate', 'no');
  rows.forEach(function (r) {
    var saved = parseInt(get(r[1]), 10);
    var cur = saved >= 0 && saved < r[2].length ? saved : 0;
    r[3](cur);
    var row = document.createElement('div');
    row.className = 'cpick-row';
    var html = '<span>' + r[0] + '</span><div>';
    for (var i = 0; i < r[2].length; i++) html += '<button type="button" data-i="' + i + '"' + (i === cur ? ' class="on"' : '') + '>' + (i + 1) + '</button>';
    row.innerHTML = html + '</div>';
    row.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]');
      if (!b) return;
      var i = +b.getAttribute('data-i');
      r[3](i); put(r[1], String(i));
      row.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
    });
    bar.appendChild(row);
  });
  document.body.appendChild(bar);
  document.body.classList.add('has-cpick');
})();
