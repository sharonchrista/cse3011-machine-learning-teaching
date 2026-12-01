(function () {
  var data = JSON.parse(document.getElementById('deck-data').textContent);
  var stage = document.getElementById('stage');
  var img = document.getElementById('slide');
  var notesBox = document.getElementById('notes');
  var notesText = document.getElementById('notesText');
  var notesBtn = document.getElementById('notesBtn');
  var jump = document.getElementById('jump');
  var idx = 0;
  var cache = {};
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var lectureIds = [].map.call(jump.options, function (o) { return o.value; });

  function preload(i) {
    if (i < 0 || i >= data.length || cache[i]) return;
    cache[i] = new Image(); cache[i].src = data[i].src;
  }
  function show(i) {
    idx = Math.max(0, Math.min(data.length - 1, i));
    var d = data[idx];
    img.src = d.src; img.alt = d.alt;
    document.getElementById('count').textContent = (idx + 1) + ' / ' + data.length;
    document.getElementById('bar').style.width = ((idx + 1) / data.length * 100) + '%';
    notesText.textContent = d.notes || 'No notes for this slide.';
    if (location.hash.slice(1) !== d.id) history.replaceState(null, '', '#' + d.id);
    var best = 'cover';
    for (var k = 0; k <= idx; k++) {
      var base = data[k].id.split('-')[0];
      if (lectureIds.indexOf(base) >= 0) best = base;
    }
    jump.value = best;
    preload(idx + 1); preload(idx + 2); preload(idx - 1);
  }
  function next() { if (idx < data.length - 1) show(idx + 1); }
  function prev() { if (idx > 0) show(idx - 1); }
  function setNotes(on) {
    notesBox.hidden = !on; notesBtn.setAttribute('aria-pressed', on); store.set('cse1006-notes', on ? '1' : '0');
  }
  function fullscreen() {
    var el = stage.parentElement;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  }
  function find(id) { for (var i = 0; i < data.length; i++) if (data[i].id === id) return i; return -1; }

  document.getElementById('next').onclick = next;
  document.getElementById('prev').onclick = prev;
  document.getElementById('fsBtn').onclick = fullscreen;
  notesBtn.onclick = function () { setNotes(notesBox.hidden); };
  jump.onchange = function () { show(find(jump.value)); stage.focus(); };
  stage.addEventListener('click', function (e) {
    var r = stage.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.25) prev(); else next();
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.matches('select, input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(data.length - 1);
    else if (e.key === 'f' || e.key === 'F') fullscreen();
    else if (e.key === 'n' || e.key === 'N') setNotes(notesBox.hidden);
  });
  window.addEventListener('hashchange', function () {
    var i = find(location.hash.slice(1));
    if (i >= 0 && i !== idx) show(i);
  });

  setNotes(store.get('cse1006-notes') === '1');
  var start = find(location.hash.slice(1));
  show(start >= 0 ? start : 0);
})();
