/* Card lessons (2321 modules 2-3, Code & Game 1-2): turns the platform's card markup into the page.
   Tags: media-container, spoiler, example, teacher-notes, video-block, link-button, pre/code, columns, table, embed, and the exercises
   order-sentence-verify, dnd-image-set, group, test, input-exercise, file-answer, check-list, choice-image, essay.
   Exercises only say "correct" / "try again": the right answer is never shown. State lives in memory per task. */
(function () {
  'use strict';
  var B = window.BO, t = B.t, I = B.I, esc = B.esc;
  var mem = {};   /* per task id: exercise state, survives switching tasks */

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function moveKids(from, to) { while (from.firstChild) to.appendChild(from.firstChild); return to; }
  function seedShuffle(arr, seed) {
    var a = arr.slice(), h = 0, i;
    for (i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    for (i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; var j = h % (i + 1), x = a[i]; a[i] = a[j]; a[j] = x; }
    if (a.length > 1 && a.every(function (v, k) { return v === arr[k]; })) a.push(a.shift());
    return a;
  }
  function feedback(box, ok) {
    var f = box.querySelector('.cx-fb'); if (!f) { f = el('div', 'cx-fb'); box.appendChild(f); }
    f.className = 'cx-fb ' + (ok ? 'ok' : 'ko'); f.textContent = ok ? t('right') : t('wrong');
    box.classList.toggle('cx-done', ok);
    if (!ok) { box.classList.remove('cx-shake'); void box.offsetWidth; box.classList.add('cx-shake'); }
  }
  function checkBtn(onClick) { var b = el('button', 'cx-check', esc(t('check'))); b.type = 'button'; b.onclick = onClick; return b; }

  /* drag to reorder / swap, mouse + touch */
  function dragList(items, onDrop) {
    var from = -1;
    items.forEach(function (it) {
      it.setAttribute('draggable', 'true');
      it.addEventListener('dragstart', function (e) { from = +it.getAttribute('data-pos'); it.classList.add('dragging'); try { e.dataTransfer.setData('text/plain', String(from)); } catch (x) {} });
      it.addEventListener('dragend', function () { it.classList.remove('dragging'); items.forEach(function (o) { o.classList.remove('over'); }); });
      it.addEventListener('dragover', function (e) { e.preventDefault(); it.classList.add('over'); });
      it.addEventListener('dragleave', function () { it.classList.remove('over'); });
      it.addEventListener('drop', function (e) { e.preventDefault(); var to = +it.getAttribute('data-pos'); if (from >= 0 && to !== from) onDrop(from, to); from = -1; });
      it.addEventListener('touchstart', function () { from = +it.getAttribute('data-pos'); }, { passive: true });
      it.addEventListener('touchend', function (e) {
        var p = e.changedTouches[0], over = document.elementFromPoint(p.clientX, p.clientY);
        over = over && over.closest('[data-pos]');
        if (over && from >= 0 && over.parentNode === it.parentNode) { var to = +over.getAttribute('data-pos'); if (to !== from) onDrop(from, to); }
        from = -1;
      });
    });
  }

  /* ---------- static blocks ---------- */
  function mediaContainer(n) {
    var pos = n.getAttribute('media-position') || 'left', w = n.getAttribute('image-width') || 'default';
    var box = el('div', 'cm cm--' + pos + ' cm--' + w);
    var media = n.querySelector('media-container-media'), content = n.querySelector('media-container-content');
    var m = el('div', 'cm__media'), c = el('div', 'cm__content');
    if (media) moveKids(media, m);
    if (content) moveKids(content, c);
    if (m.querySelector('img,video')) box.appendChild(m); else box.classList.add('cm--nomedia');
    box.appendChild(c);
    n.replaceWith(box);
  }
  function spoiler(n) {
    var title = n.getAttribute('title') || (n.querySelector('spoiler-title') || {}).textContent || '';
    var box = el('div', 'sp'), h = el('button', 'sp__h', '<span>' + esc(title) + '</span>' + I.chevDown), b = el('div', 'sp__b');
    h.type = 'button';
    var content = n.querySelector('spoiler-content'); if (content) moveKids(content, b);
    h.onclick = function () { box.classList.toggle('open'); };
    box.appendChild(h); box.appendChild(b); n.replaceWith(box);
  }
  function example(n) {
    var box = el('div', 'ex'), title = n.getAttribute('title');
    if (title) box.appendChild(el('div', 'ex__t', esc(title)));
    moveKids(n, box); n.replaceWith(box);
  }
  function teacherNotes(n) {
    var box = el('div', 'tn', '<div class="tn__t">' + I.users + '<span>' + esc(t('teacherNotes')) + '</span></div>');
    moveKids(n, box); n.replaceWith(box);
  }
  function videoBlock(n) {
    var src = n.getAttribute('src') || '';
    if (/^https:\/\/drive\.google\.com\//.test(src)) {   /* heavy videos live on Google Drive (see tools/gen_cards.ps1): Drive player, needs internet */
      var box = el('div', 'vb vb--drive'), f = document.createElement('iframe');
      f.src = src; f.loading = 'lazy'; f.setAttribute('allow', 'autoplay; fullscreen'); f.setAttribute('allowfullscreen', '');
      box.appendChild(f); n.replaceWith(box); return;
    }
    var v = el('video', 'vb'); v.controls = true; v.preload = 'metadata'; v.src = n.getAttribute('src'); v.setAttribute('playsinline', '');
    n.replaceWith(v);
  }
  function linkButton(n) {
    var wrap = el('div', 'lb-wrap lb-' + (n.getAttribute('align') || 'center'));
    var a = el('a', 'lb', esc(n.getAttribute('text') || n.getAttribute('href')));
    a.href = n.getAttribute('href'); a.target = '_blank'; a.rel = 'noopener noreferrer';
    wrap.appendChild(a); n.replaceWith(wrap);
  }
  function image(img) {
    var w = img.getAttribute('width'), al = img.getAttribute('data-align');
    if (w) { img.style.width = /%|px$/.test(w) ? w : w + 'px'; img.removeAttribute('width'); }
    if (al === 'center' || w) img.classList.add('img-c');
    img.classList.add('zoomable');
  }

  /* ---------- exercises ---------- */
  function orderVerify(n, st) {
    var id = n.id || 'ov', items = Array.prototype.map.call(n.querySelectorAll('order-sentence-verify-item'), function (x) { return x.innerHTML; });
    var s = st[id] = st[id] || { order: seedShuffle(items.map(function (_, i) { return i; }), id), done: false };
    var box = el('div', 'cx cx-order');
    function draw() {
      box.innerHTML = '';
      var list = el('div', 'cx-list');
      s.order.forEach(function (oi, pos) {
        list.appendChild(el('div', 'cx-item', '<span class="cx-grip">' + I.grip + '</span><span class="cx-idx">' + (pos + 1) + '</span><span>' + items[oi] + '</span>'));
        list.lastChild.setAttribute('data-pos', pos);
      });
      box.appendChild(list);
      if (!s.done) {
        dragList(Array.prototype.slice.call(list.children), function (a, b) { var x = s.order.splice(a, 1)[0]; s.order.splice(b, 0, x); draw(); });
        box.appendChild(checkBtn(function () { var ok = s.order.every(function (v, i) { return v === i; }); s.done = ok; if (ok) draw(); feedback(box, ok); }));
      } else feedback(box, true);
    }
    draw(); n.replaceWith(box);
  }
  function dndImageSet(n, st) {
    var id = n.id || 'dnd';
    var drags = Array.prototype.map.call(n.querySelectorAll('dnd-drag'), function (d) { return { id: d.getAttribute('drag-id'), text: d.innerHTML }; });
    var drops = Array.prototype.map.call(n.querySelectorAll('dnd-drop'), function (d) { return { src: d.getAttribute('resource-id'), ok: (d.getAttribute('drag-ids') || '').split(',') }; });
    var s = st[id] = st[id] || { pool: seedShuffle(drags.map(function (_, i) { return i; }), id), slot: drops.map(function () { return -1; }), done: false };
    var box = el('div', 'cx cx-dnd');
    function place(di, slot) {
      if (s.done) return;
      var p = s.pool.indexOf(di); if (p >= 0) s.pool.splice(p, 1);
      var old = s.slot.indexOf(di); if (old >= 0) s.slot[old] = -1;
      if (slot >= 0) { if (s.slot[slot] >= 0) s.pool.push(s.slot[slot]); s.slot[slot] = di; } else s.pool.push(di);
      draw();
    }
    function chip(di) { var c = el('span', 'cx-chip', drags[di].text); c.setAttribute('data-drag', di); c.draggable = !s.done; return c; }
    function draw() {
      box.innerHTML = '';
      var pool = el('div', 'cx-pool'); s.pool.forEach(function (di) { pool.appendChild(chip(di)); });
      pool.setAttribute('data-slot', '-1');
      var zones = el('div', 'cx-zones');
      drops.forEach(function (d, k) {
        var z = el('div', 'cx-zone', '<img src="' + esc(d.src) + '" alt="">');
        var slot = el('div', 'cx-slot' + (s.slot[k] < 0 ? ' empty' : ''), s.slot[k] < 0 ? esc(t('dragHere')) : '');
        if (s.slot[k] >= 0) slot.appendChild(chip(s.slot[k]));
        slot.setAttribute('data-slot', k); z.appendChild(slot); zones.appendChild(z);
      });
      box.appendChild(pool); box.appendChild(zones);
      if (s.done) { feedback(box, true); return; }
      var dragging = -1;
      box.querySelectorAll('[data-drag]').forEach(function (c) {
        c.addEventListener('dragstart', function (e) { dragging = +c.getAttribute('data-drag'); try { e.dataTransfer.setData('text/plain', String(dragging)); } catch (x) {} });
        c.addEventListener('click', function () { if (c.parentNode.classList.contains('cx-slot')) place(+c.getAttribute('data-drag'), -1); });
        c.addEventListener('touchstart', function () { dragging = +c.getAttribute('data-drag'); }, { passive: true });
        c.addEventListener('touchend', function (e) {
          var p = e.changedTouches[0], o = document.elementFromPoint(p.clientX, p.clientY); o = o && o.closest('[data-slot]');
          if (o && dragging >= 0) place(dragging, +o.getAttribute('data-slot')); dragging = -1;
        });
      });
      box.querySelectorAll('[data-slot]').forEach(function (z) {
        z.addEventListener('dragover', function (e) { e.preventDefault(); z.classList.add('over'); });
        z.addEventListener('dragleave', function () { z.classList.remove('over'); });
        z.addEventListener('drop', function (e) { e.preventDefault(); z.classList.remove('over'); if (dragging >= 0) place(dragging, +z.getAttribute('data-slot')); dragging = -1; });
      });
      if (!s.pool.length) box.appendChild(checkBtn(function () {
        var ok = s.slot.every(function (di, k) { return di >= 0 && drops[k].ok.indexOf(drags[di].id) >= 0; });
        s.done = ok; if (ok) draw(); else feedback(box, false);
      }));
    }
    draw(); n.replaceWith(box);
  }
  function group(n, st) {
    var id = n.id || 'grp', rows = n.querySelectorAll('group-row');
    var left = [], right = [];
    Array.prototype.forEach.call(rows, function (r) { left.push((r.querySelector('group-left') || {}).innerHTML || ''); right.push((r.querySelector('group-right') || {}).innerHTML || ''); });
    var s = st[id] = st[id] || { order: seedShuffle(right.map(function (_, i) { return i; }), id), done: false };
    var box = el('div', 'cx cx-group');
    function draw() {
      box.innerHTML = '';
      var grid = el('div', 'cx-pairs');
      left.forEach(function (l, i) {
        var row = el('div', 'cx-pair', '<div class="cx-card">' + l + '</div><span class="cx-arrow">' + I.swap + '</span>');
        var r = el('div', 'cx-card cx-card--drag', '<span class="cx-grip">' + I.grip + '</span><span>' + right[s.order[i]] + '</span>');
        r.setAttribute('data-pos', i); row.appendChild(r); grid.appendChild(row);
      });
      box.appendChild(grid);
      if (s.done) { feedback(box, true); return; }
      dragList(Array.prototype.slice.call(grid.querySelectorAll('.cx-card--drag')), function (a, b) { var x = s.order[a]; s.order[a] = s.order[b]; s.order[b] = x; draw(); });
      box.appendChild(checkBtn(function () { var ok = s.order.every(function (v, i) { return v === i; }); s.done = ok; if (ok) draw(); else feedback(box, false); }));
    }
    draw(); n.replaceWith(box);
  }
  function test(n, st) {
    var id = n.id || 'test', q = n.querySelector('test-question');
    var multi = q && q.getAttribute('multiple') === 'true';
    var text = (n.querySelector('test-question-text') || {}).innerHTML || '';
    var opts = Array.prototype.map.call(n.querySelectorAll('test-item'), function (x) { return { html: x.innerHTML, ok: x.getAttribute('correct') === 'true' }; });
    var s = st[id] = st[id] || { sel: [], done: false };
    var box = el('div', 'cx cx-test');
    function draw() {
      box.innerHTML = '<div class="cx-q">' + text + '</div><div class="cx-opts">' + opts.map(function (o, i) {
        var on = s.sel.indexOf(i) >= 0;
        return '<button type="button" class="cx-opt' + (on ? ' on' : '') + (multi ? ' multi' : '') + '" data-o="' + i + '"><span class="cx-box">' + (on ? I.check : '') + '</span><span>' + o.html + '</span></button>';
      }).join('') + '</div>';
      if (s.done) { box.querySelectorAll('.cx-opt').forEach(function (b) { b.disabled = true; }); feedback(box, true); return; }
      box.querySelectorAll('.cx-opt').forEach(function (b) {
        b.onclick = function () {
          var i = +b.getAttribute('data-o'), p = s.sel.indexOf(i);
          if (multi) { if (p >= 0) s.sel.splice(p, 1); else s.sel.push(i); } else s.sel = [i];
          draw();
        };
      });
      if (s.sel.length) box.appendChild(checkBtn(function () {
        /* survey questions accept any answer: every option marked correct, or an ungraded poll (graded="false", no option marked) */
        var survey = opts.every(function (o) { return o.ok; }) || n.getAttribute('graded') === 'false';
        var ok = survey || opts.every(function (o, i) { return o.ok === (s.sel.indexOf(i) >= 0); });
        s.done = ok; if (ok) draw(); else feedback(box, false);
      }));
    }
    draw(); n.replaceWith(box);
  }
  function inputExercise(n, st, task) {
    var id = (n.id || 'inp') + ':' + (st._k = (st._k || 0) + 1);   /* same id is reused across cards: keep one state per occurrence */
    var status = ((n.querySelector('input-answer') || {}).textContent || '').trim();
    var s = st[id] = st[id] || { v: '', sent: false };
    var box = el('div', 'cx cx-input');
    function draw() {
      box.innerHTML = '<div class="cx-row"><input type="text" class="cx-in" placeholder="' + esc(n.getAttribute('placeholder') || '') + '"' + (s.sent ? ' disabled' : '') + '>' +
        '<button type="button" class="cx-send"' + (s.sent || !s.v.trim() ? ' disabled' : '') + '>' + esc(t('inputSend')) + '</button></div>' +
        (s.sent ? '<div class="cx-status">' + I.check + '<span>' + esc(t('inputSent')) + (status ? ' · ' + esc(status) : '') + '</span></div>' : '');
      var inp = box.querySelector('.cx-in'), btn = box.querySelector('.cx-send');
      inp.value = s.v;
      inp.oninput = function () { s.v = inp.value; btn.disabled = !s.v.trim(); };
      inp.onkeydown = function (e) { if (e.key === 'Enter' && s.v.trim()) btn.click(); };
      btn.onclick = function () { s.sent = true; B.lmsSend('progress', { task: task.id, exercise: n.id || 'input' }); draw(); };
    }
    draw(); n.replaceWith(box);
  }
  function fileAnswer(n, st, task) {
    var id = n.id || 'file', s = st[id] = st[id] || { name: '', sent: false };
    var box = el('div', 'cx cx-file');
    function draw() {
      box.innerHTML = '<input type="file" style="display:none">' +
        '<div class="cx-row"><button type="button" class="cx-up"' + (s.sent ? ' disabled' : '') + '>' + I.plus + '<span>' + esc(t('uploadFile')) + '</span></button>' +
        (s.name ? '<span class="cx-fname">' + I.file + esc(s.name) + '</span>' : '') +
        (s.name && !s.sent ? '<button type="button" class="cx-send">' + esc(t('inputSend')) + '</button>' : '') + '</div>' +
        (s.sent ? '<div class="cx-status">' + I.check + '<span>' + esc(t('fileSent')) + '</span></div>' : '');
      var f = box.querySelector('input');
      box.querySelector('.cx-up').onclick = function () { f.click(); };
      f.onchange = function () { if (f.files[0]) { s.name = f.files[0].name; draw(); } };
      var send = box.querySelector('.cx-send');
      if (send) send.onclick = function () { s.sent = true; B.lmsSend('progress', { task: task.id, exercise: id }); draw(); };
    }
    draw(); n.replaceWith(box);
  }

  /* ---------- Code & Game tags ---------- */
  function columns(n) {
    var cols = Array.prototype.filter.call(n.children, function (c) { return c.tagName === 'COLUMN'; });
    var box = el('div', 'cols cols--' + (n.getAttribute('gap') || 'medium'));
    box.style.gridTemplateColumns = cols.map(function (c) { var w = c.getAttribute('width'); return w && /%$/.test(w) ? parseFloat(w) + 'fr' : '1fr'; }).join(' ');
    cols.forEach(function (c) { box.appendChild(moveKids(c, el('div', 'cols__c'))); });
    n.replaceWith(box);
  }
  function table(n) {
    var wrap = el('div', 'tbl' + (n.getAttribute('striped') === 'true' ? ' tbl--striped' : ''));
    n.parentNode.insertBefore(wrap, n); wrap.appendChild(n);
  }
  function embed(n) {
    var box = el('div', 'emb'), f = document.createElement('iframe');
    f.src = n.getAttribute('src'); f.title = n.getAttribute('title') || ''; f.loading = 'lazy';
    f.style.height = (parseInt(n.getAttribute('height'), 10) || 480) + 'px';
    f.setAttribute('allow', 'clipboard-write; fullscreen'); f.setAttribute('allowfullscreen', '');
    box.appendChild(f); n.replaceWith(box);
  }
  function checkList(n, st) {
    var id = n.id || 'cl', items = Array.prototype.map.call(n.querySelectorAll('check-item'), function (x) { return x.innerHTML; });
    var s = st[id] = st[id] || { on: [] };
    var box = el('div', 'cx cx-checklist');
    function draw() {
      box.innerHTML = '<div class="cx-checks">' + items.map(function (h, i) {
        var on = s.on.indexOf(i) >= 0;
        return '<button type="button" class="cx-chk' + (on ? ' on' : '') + '" data-i="' + i + '"><span class="cx-box">' + (on ? I.check : '') + '</span><span>' + h + '</span></button>';
      }).join('') + '</div>';
      box.querySelectorAll('.cx-chk').forEach(function (b) {
        b.onclick = function () { var i = +b.getAttribute('data-i'), p = s.on.indexOf(i); if (p >= 0) s.on.splice(p, 1); else s.on.push(i); draw(); };
      });
    }
    draw(); n.replaceWith(box);
  }
  /* "click the picture to see it": every option shows its picture; a click shows or hides its text. No right answer. */
  function choiceImage(n, st) {
    var key = 'ci:' + (st._c = (st._c || 0) + 1);
    var opts = Array.prototype.map.call(n.querySelectorAll('choice-image-option'), function (o) {
      return { src: o.getAttribute('resource-id') || o.getAttribute('resourceId'), html: (o.querySelector('choice-image-option-content') || {}).innerHTML || '' };
    });
    var s = st[key] = st[key] || { on: [] };
    var box = el('div', 'cx cx-choiceimg');
    function draw() {
      box.innerHTML = '<div class="cx-choices">' + opts.map(function (o, i) {
        return '<button type="button" class="cx-choice' + (s.on.indexOf(i) >= 0 ? ' on' : '') + '" data-i="' + i + '"><img src="' + esc(o.src) + '" alt=""><div class="cx-choice__t">' + o.html + '</div></button>';
      }).join('') + '</div>';
      box.querySelectorAll('.cx-choice').forEach(function (b) {
        b.onclick = function () { var i = +b.getAttribute('data-i'), p = s.on.indexOf(i); if (p >= 0) s.on.splice(p, 1); else s.on.push(i); draw(); };
      });
    }
    draw(); n.replaceWith(box);
  }
  function essay(n, st, task) {
    var id = (n.id || 'essay') + ':' + (st._e = (st._e || 0) + 1);
    var topic = (n.getAttribute('topic') || '').trim();
    var s = st[id] = st[id] || { v: '', sent: false };
    var box = el('div', 'cx cx-essay');
    function draw() {
      box.innerHTML = (topic ? '<div class="cx-topic">' + esc(topic) + '</div>' : '') +
        '<textarea class="cx-ta" placeholder="' + esc(n.getAttribute('placeholder') || '') + '"' + (s.sent ? ' disabled' : '') + '></textarea>' +
        (s.sent ? '<div class="cx-status">' + I.check + '<span>' + esc(t('inputSent')) + '</span></div>'
                : '<button type="button" class="cx-send"' + (s.v.trim() ? '' : ' disabled') + '>' + esc(t('inputSend')) + '</button>');
      var ta = box.querySelector('.cx-ta'), btn = box.querySelector('.cx-send');
      ta.value = s.v;
      if (btn) {
        ta.oninput = function () { s.v = ta.value; btn.disabled = !s.v.trim(); };
        btn.onclick = function () { s.sent = true; B.lmsSend('progress', { task: task.id, exercise: n.id || 'essay' }); draw(); };
      }
    }
    draw(); n.replaceWith(box);
  }

  /* ---------- 3D Modelling tags ---------- */
  function cardBox(n) {
    var box = el('div', 'cb cb--' + (n.getAttribute('background') || 'blue') + ' cb--p' + (n.getAttribute('padding') || 'm'));
    moveKids(n, box); n.replaceWith(box);
  }
  function gallery(n) {
    var box = el('div', 'gal cols--' + (n.getAttribute('gap') || 'medium'));
    box.style.gridTemplateColumns = 'repeat(' + (parseInt(n.getAttribute('columns'), 10) || 3) + ',minmax(0,1fr))';
    Array.prototype.forEach.call(n.querySelectorAll('gallery-item'), function (it) {
      var cap = ((it.querySelector('gallery-caption') || {}).innerHTML || '').trim();
      var fig = el('figure', 'gal__i', '<img src="' + esc(it.getAttribute('src') || '') + '" alt="">' + (cap ? '<figcaption>' + cap + '</figcaption>' : ''));
      if (n.getAttribute('expandable') !== 'false') fig.querySelector('img').className = 'zoomable';
      box.appendChild(fig);
    });
    n.replaceWith(box);
  }
  /* "choose your case": a click on an option opens its content (one at a time). No right answer.
     The panels are real moved nodes, so tags inside them (media-container, link-button...) are rendered by the later passes. */
  function choice(n, st) {
    var key = 'ch:' + (st._h = (st._h || 0) + 1), s = st[key] = st[key] || { on: -1 };
    var box = el('div', 'cx cx-branch'), title = n.getAttribute('title');
    if (title) box.appendChild(el('div', 'cx-q', esc(title)));
    var list = el('div', 'cx-opts'), panels = [], btns = [];
    Array.prototype.filter.call(n.children, function (c) { return c.tagName === 'CHOICE-OPTION'; }).forEach(function (o, i) {
      var label = o.getAttribute('title') || (o.querySelector('choice-option-title') || {}).textContent || '';
      var b = el('button', 'cx-opt', '<span class="cx-box"></span><span>' + esc(label) + '</span>'); b.type = 'button';
      var p = el('div', 'cx-branch__p'), c = o.querySelector('choice-option-content'); if (c) moveKids(c, p);
      b.onclick = function () { s.on = s.on === i ? -1 : i; sync(); };
      list.appendChild(b); list.appendChild(p); btns.push(b); panels.push(p);
    });
    function sync() { btns.forEach(function (b, i) { var on = s.on === i; b.classList.toggle('on', on); b.querySelector('.cx-box').innerHTML = on ? I.check : ''; panels[i].style.display = on ? '' : 'none'; }); }
    box.appendChild(list); sync(); n.replaceWith(box);
  }

  /* ---------- Digital Creativity tags ---------- */
  /* page-background: picture behind the whole lesson page (the scroll area), reset on every card */
  function pageBackground(root) {
    var host = root.closest('.scroll') || root.parentNode;
    host.style.backgroundImage = ''; host.style.backgroundSize = ''; host.style.backgroundPosition = ''; host.classList.remove('has-pbg');
    var n = root.querySelector('page-background'); if (!n) return;
    var src = (n.getAttribute('src') || '').trim();
    if (src) {
      host.style.backgroundImage = 'url("' + src.replace(/"/g, '%22') + '")';
      host.style.backgroundSize = n.getAttribute('fit') === 'contain' ? 'contain' : 'cover';
      host.style.backgroundPosition = (n.getAttribute('focus-x') || 50) + '% ' + (n.getAttribute('focus-y') || 50) + '%';
      host.classList.add('has-pbg');
    }
    Array.prototype.slice.call(root.querySelectorAll('page-background')).forEach(function (x) { x.remove(); });
  }
  /* free-image / speech-bubble with anchor="image": placed over the picture just before them (x, y, width in %) */
  function overlays(root) {
    Array.prototype.slice.call(root.querySelectorAll('free-image, speech-bubble')).forEach(function (n) {
      var isImg = n.tagName === 'FREE-IMAGE', src = isImg ? (n.getAttribute('src') || '').trim() : '';
      if (isImg && !src) { n.remove(); return; }   /* empty placeholder in the source */
      var prev = n.previousElementSibling;
      while (prev && /^(FREE-IMAGE|SPEECH-BUBBLE)$/.test(prev.tagName)) prev = prev.previousElementSibling;
      var anchor = prev && prev.tagName === 'IMG' ? prev : (prev && prev.classList.contains('ov-wrap') ? prev : null);
      var o = isImg ? el('img', 'ov ov-img') : el('div', 'ov ov-bubble ov-bubble--' + (n.getAttribute('tail') || 'bottom-left'));
      if (isImg) { o.src = src; o.alt = ''; } else moveKids(n, o);
      o.style.width = (parseFloat(n.getAttribute('width')) || 40) + '%';
      o.style.zIndex = n.getAttribute('z-index') || 2;
      if (!anchor) { o.classList.add('ov--inline'); n.replaceWith(o); return; }
      var wrap = anchor.classList && anchor.classList.contains('ov-wrap') ? anchor : null;
      if (!wrap) { wrap = el('div', 'ov-wrap'); anchor.replaceWith(wrap); wrap.appendChild(anchor); }
      o.style.left = (parseFloat(n.getAttribute('x')) || 0) + '%'; o.style.top = (parseFloat(n.getAttribute('y')) || 0) + '%';
      wrap.appendChild(o); n.remove();
    });
  }
  /* swap: a click on the "before" part shows the "after" part (and back) */
  function swap(n, st) {
    var key = 'sw:' + (st._s = (st._s || 0) + 1), s = st[key] = st[key] || { on: false };
    var box = el('div', 'sw sw--' + (n.getAttribute('effect') || 'pop'));
    var a = el('div', 'sw__before'), b = el('div', 'sw__after');
    var nb = n.querySelector('swap-before'), na = n.querySelector('swap-after');
    if (nb) moveKids(nb, a); if (na) moveKids(na, b);
    box.appendChild(a); box.appendChild(b);
    function sync() { a.style.display = s.on ? 'none' : ''; b.style.display = s.on ? '' : 'none'; }
    box.onclick = function () { s.on = !s.on; sync(); };
    sync(); n.replaceWith(box);
  }
  /* test-image: a test whose answers are pictures with a caption. All options correct = survey, any answer accepted. */
  function testImage(n, st) {
    var id = (n.id || 'timg') + ':ti', q = n.querySelector('test-image-question');
    var multi = q && q.getAttribute('multiple') === 'true';
    var opts = Array.prototype.map.call(n.querySelectorAll('test-image-item'), function (x) {
      return { src: x.getAttribute('resource-id') || '', cap: x.getAttribute('caption') || '', ok: x.getAttribute('correct') === 'true' };
    });
    var s = st[id] = st[id] || { sel: [], done: false };
    var box = el('div', 'cx cx-test cx-timg');
    function draw() {
      box.innerHTML = '<div class="cx-q">' + (q ? q.innerHTML : '') + '</div><div class="cx-timgs">' + opts.map(function (o, i) {
        var on = s.sel.indexOf(i) >= 0;
        return '<button type="button" class="cx-opt cx-timg__o' + (on ? ' on' : '') + (multi ? ' multi' : '') + '" data-o="' + i + '"><img src="' + esc(o.src) + '" alt=""><span class="cx-timg__c"><span class="cx-box">' + (on ? I.check : '') + '</span>' + esc(o.cap) + '</span></button>';
      }).join('') + '</div>';
      if (s.done) { box.querySelectorAll('.cx-opt').forEach(function (b) { b.disabled = true; }); feedback(box, true); return; }
      box.querySelectorAll('.cx-opt').forEach(function (b) {
        b.onclick = function () { var i = +b.getAttribute('data-o'), p = s.sel.indexOf(i); if (multi) { if (p >= 0) s.sel.splice(p, 1); else s.sel.push(i); } else s.sel = [i]; draw(); };
      });
      if (s.sel.length) box.appendChild(checkBtn(function () {
        var survey = opts.every(function (o) { return o.ok; }) || n.getAttribute('graded') === 'false';
        var ok = survey || opts.every(function (o, i) { return o.ok === (s.sel.indexOf(i) >= 0); });
        s.done = ok; if (ok) draw(); else feedback(box, false);
      }));
    }
    draw(); n.replaceWith(box);
  }

  function all(root, sel, fn) { Array.prototype.slice.call(root.querySelectorAll(sel)).forEach(fn); }

  window.BO_CARDS = {
    render: function (root, task, lightbox) {
      var st = mem[task.id] = mem[task.id] || {}; st._k = 0; st._c = 0; st._e = 0; st._h = 0; st._s = 0;
      if (task.missing) { root.innerHTML = '<p class="cd-missing">' + esc(t('notInCopy')) + '</p>'; pageBackground(root); return; }   /* BO row whose card is not in the source .txt */
      root.innerHTML = task.html;
      pageBackground(root);
      var kids = root.children;
      if (kids.length && kids[0].tagName === 'IMG') kids[0].className = 'cd-banner cd-banner--top';
      if (kids.length > 1 && kids[kids.length - 1].tagName === 'IMG') kids[kids.length - 1].className = 'cd-banner cd-banner--bottom';
      all(root, 'img:not(.cd-banner)', image);
      overlays(root);
      all(root, 'choice', function (n) { choice(n, st); });
      all(root, 'swap', function (n) { swap(n, st); });
      all(root, 'test-image', function (n) { testImage(n, st); });
      all(root, 'card', cardBox);
      all(root, 'gallery', gallery);
      all(root, 'media-container', mediaContainer);
      all(root, 'spoiler', spoiler);
      all(root, 'example', example);
      all(root, 'teacher-notes', teacherNotes);
      all(root, 'video-block', videoBlock);
      all(root, 'link-button', linkButton);
      all(root, 'order-sentence-verify', function (n) { orderVerify(n, st); });
      all(root, 'dnd-image-set', function (n) { dndImageSet(n, st); });
      all(root, 'group', function (n) { group(n, st); });
      all(root, 'test', function (n) { test(n, st); });
      all(root, 'input-exercise', function (n) { inputExercise(n, st, task); });
      all(root, 'file-answer', function (n) { fileAnswer(n, st, task); });
      all(root, 'columns', columns);
      all(root, 'table', table);
      all(root, 'embed', embed);
      all(root, 'check-list', function (n) { checkList(n, st); });
      all(root, 'choice-image', function (n) { choiceImage(n, st); });
      all(root, 'essay', function (n) { essay(n, st, task); });
      all(root, 'img.zoomable', function (img) { img.onclick = function () { lightbox(img.src); }; });
    }
  };
})();
