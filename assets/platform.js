/* Learning platform copy · teacher view of a lesson: platform.html?course=<id>&lesson=<id>&task=<n>
   Task types: UNIVERSAL (content), CHAT (content + robot chat), QUIZ (start screen + player). */
(function () {
  'use strict';
  var B = window.BO, t = B.t, I = B.I, esc = B.esc;
  var app = document.getElementById('app');
  var courseId = B.Q.get('course'), lessonId = B.Q.get('lesson');
  var cur = Math.max(1, parseInt(B.Q.get('task') || '1', 10) || 1);
  var L = null, RAW = null, TASKS = [];
  var chats = {};       /* in-page chat history per task id */
  var quizzes = {};     /* in-page quiz state per task id */
  var tab = 'assignment';

  document.documentElement.setAttribute('data-theme', B.STORE.get('theme', 'light'));
  document.documentElement.lang = B.lang;

  /* ---------- load ---------- */
  function load() {
    var reg = (window.BO_COURSES || []).filter(function (c) { return String(c.id) === String(courseId); })[0];
    if (!reg) return fail('Course ' + courseId + ' is not in courses/registry.js');
    B.loadScript(reg.folder + 'course.js').then(function () {
      var c = window.BO_COURSE_DATA[courseId], les = null;
      c.modules.forEach(function (m) { (m.lessons || []).forEach(function (l) { if (String(l.id) === String(lessonId)) les = l; }); });
      if (!les || !les.file) throw new Error(t('notInCopyLesson'));
      return B.loadScript(reg.folder + les.file).then(function () {
        L = window.BO_LESSON_DATA[les.id];
        return L.raw ? B.loadScript(reg.folder + L.raw) : null;
      });
    }).then(function () {
      RAW = (L.rawVar && window[L.rawVar]) || [];
      TASKS = L.inClass.map(function (a) {
        var r = RAW.filter(function (x) { return x.id === a.id; })[0] || {};
        var q = a.quiz ? JSON.parse(JSON.stringify(a.quiz)) : null;
        if (q && !q.questions && r.questions) q.questions = r.questions;
        if (q && q.keys) q.questions.forEach(function (qq, i) { if (q.keys[i] !== undefined) qq.key = q.keys[i]; });
        return { n: a.n, id: a.id, title: a.title, type: a.type, format: a.format || '', missing: !!a.missing, html: a.html || r.html || '', chat: r.chat || [], quiz: q };
      });
      if (cur > TASKS.length) cur = 1;
      render();
      B.lmsSend('ready', {});
    }).catch(function (e) { fail(e.message); });
  }
  function fail(msg) { app.innerHTML = '<div class="pf-err">' + esc(t('loadError')) + '<br><small>' + esc(msg) + '</small></div>'; }
  function T() { return TASKS[cur - 1]; }
  function boUrl() { return B.link('index.html', {}) + '#/course/' + courseId + '/assignments/' + lessonId; }

  /* ---------- shell ---------- */
  function render() {
    var task = T();
    document.title = task.title;
    var isQuiz = task.type === 'QUIZ';
    app.innerHTML =
      '<div class="pf">' +
      '<header class="pf-head"><a class="pf-logo" href="' + boUrl() + '"><img src="assets/img/kodland-logo.png" alt="kodland"></a>' +
      '<nav class="crumbs"><a href="' + boUrl() + '">' + esc(t('myCourses')) + '</a><span class="sep">' + I.chevRight + '</span><span class="cur">' + esc(task.title) + '</span></nav>' +
      '<div class="head-r"><div class="theme"><span class="ic">' + I.sun + '</span><button class="tgl" id="tgl" aria-label="' + esc(t('theme')) + '"></button><span class="ic">' + I.moon + '</span></div>' +
      '<div class="langbox"><button class="langbtn" id="langBtn">' + B.lang.toUpperCase() + ' ' + I.chevDown + '</button></div>' +
      '<div class="who"><span>' + esc(t('teacher')) + '</span><span class="ava">' + esc(t('teacher').charAt(0)) + '</span></div></div></header>' +
      '<div class="pf-body"><div class="rail">' + (isQuiz ? '<span class="rb on">' + I.star + '</span><span class="rb">' + I.atom + '</span>' : '<span class="rb on">' + I.atom + '</span>') + '</div>' +
      '<div class="stage" id="stage"></div></div>' +
      '<footer class="pf-foot"><button class="tasks-btn" id="tasksBtn">' + I.cube + '<span>' + esc(t('tasks')) + '</span>' + I.list + '</button>' +
      '<div class="navc"><button class="sqb" id="prev"' + (cur <= 1 ? ' disabled' : '') + ' aria-label="prev">' + I.arrowLeft + '</button>' +
      '<div class="cnt">' + esc(t('nOfT', { n: cur, t: TASKS.length })) + '<div class="bar"><i style="width:' + (cur / TASKS.length * 100) + '%"></i></div></div>' +
      '<button class="sqb" id="next"' + (cur >= TASKS.length ? ' disabled' : '') + ' aria-label="next">' + I.arrowRight + '</button></div>' +
      (isQuiz ? '<div class="foot-r"><button class="sqb" title="' + esc(t('report')) + '">' + I.report + '</button><button class="sqb" data-rate="down" title="' + esc(t('dislike')) + '">' + I.thumbDown + '</button><button class="sqb" data-rate="up" title="' + esc(t('like')) + '">' + I.thumbUp + '</button></div>' : '') +
      '</footer></div>';
    bindShell();
    if (isQuiz) renderQuiz(); else renderTask();
    B.markVisited('task:' + task.id);
    /* LMS: a lesson counts once all its tasks were opened; "completed" once every lesson included in the copy is done */
    var visited = B.STORE.get('visited', {}), done = TASKS.filter(function (x) { return visited['task:' + x.id]; }).length;
    if (done === TASKS.length) {
      var ld = B.STORE.get('lessonsDone', {}), first = !ld[lessonId];
      ld[lessonId] = true; B.STORE.set('lessonsDone', ld);
      var incl = []; window.BO_COURSE_DATA[courseId].modules.forEach(function (m) { (m.lessons || []).forEach(function (l) { if (l.file) incl.push(String(l.id)); }); });
      var nDone = incl.filter(function (id) { return ld[id]; }).length;
      if (nDone === incl.length) B.lmsSend('completed', { percent: 100, lessonsDone: nDone, lessonsTotal: incl.length });
      else if (first) B.lmsSend('progress', { percent: Math.round(nDone / incl.length * 100), lesson: lessonId, lessonsDone: nDone, lessonsTotal: incl.length });
    }
    if (B.DEV) {
      var d = document.createElement('div'); d.className = 'dev-bar';
      d.textContent = 'DEV · task ' + task.id + ' · ' + task.type + ' · ' + done + '/' + TASKS.length + ' visited';
      document.body.appendChild(d);
    }
  }
  function go(n, force) {
    if (n < 1 || n > TASKS.length || n === cur) return;
    var task = T(), qs = task.type === 'QUIZ' ? quizzes[task.id] : null;
    if (!force && qs && qs.phase === 'run') return leaveModal(task, qs, n);
    clearInterval(renderQuiz._timer);
    cur = n; tab = 'assignment';
    var p = new URLSearchParams(location.search); p.set('task', n);
    history.pushState({ task: n }, '', location.pathname + '?' + p.toString());
    var old = document.querySelector('.dev-bar'); if (old) old.remove();
    render();
  }
  window.addEventListener('popstate', function () {
    cur = Math.max(1, parseInt(new URLSearchParams(location.search).get('task') || '1', 10)); render();
  });

  function bindShell() {
    document.getElementById('prev').onclick = function () { go(cur - 1); };
    document.getElementById('next').onclick = function () { go(cur + 1); };
    document.getElementById('tgl').onclick = function () {
      var th = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', th); B.STORE.set('theme', th);
    };
    document.getElementById('langBtn').onclick = function (e) {
      e.stopPropagation();
      var box = this.parentNode, dd = box.querySelector('.dd');
      if (dd) { dd.remove(); return; }
      dd = document.createElement('div'); dd.className = 'dd';
      dd.innerHTML = B.LANGS.map(function (l) { return '<button data-l="' + l + '"' + (l === B.lang ? ' class="cur"' : '') + '>' + l.toUpperCase() + '</button>'; }).join('');
      box.appendChild(dd);
      dd.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (b.getAttribute('data-l') !== B.lang) B.switchLang(b.getAttribute('data-l')); else dd.remove(); }; });
    };
    document.getElementById('tasksBtn').onclick = function (e) {
      e.stopPropagation();
      var foot = this.parentNode, pop = foot.querySelector('.tasks-pop');
      if (pop) { pop.remove(); return; }
      pop = document.createElement('div'); pop.className = 'tasks-pop';
      pop.innerHTML = TASKS.map(function (x) {
        return '<button data-n="' + x.n + '"' + (x.n === cur ? ' class="cur"' : '') + '><span class="num">' + x.n + '</span><span class="tt">' + esc(x.title) + '</span><span class="ty">' + x.type + '</span></button>';
      }).join('');
      foot.appendChild(pop);
      pop.querySelectorAll('button').forEach(function (b) { b.onclick = function () { go(parseInt(b.getAttribute('data-n'), 10)); }; });
    };
    document.querySelectorAll('[data-rate]').forEach(function (b) {
      b.onclick = function () { document.querySelectorAll('[data-rate]').forEach(function (o) { if (o !== b) o.classList.remove('on'); }); b.classList.toggle('on'); };
    });
  }
  document.addEventListener('click', function (e) {
    ['.dd', '.tasks-pop', '.emoji-pick', '.composer__menu'].forEach(function (s) {
      var el = document.querySelector(s); if (el && !el.contains(e.target)) el.remove();
    });
  });

  /* ---------- UNIVERSAL / CHAT ---------- */
  function renderTask() {
    var task = T(), isChat = task.type === 'CHAT';
    var stage = document.getElementById('stage');
    stage.innerHTML = '<div class="task"><div class="task-main">' +
      '<div class="ptabs"><button class="ptab' + (tab === 'assignment' ? ' on' : '') + '" data-tab="assignment">' + esc(t('tabAssignment')) + '</button>' +
      '<button class="ptab' + (tab === 'solution' ? ' on' : '') + '" data-tab="solution">' + esc(t('tabSolution')) + '</button></div>' +
      '<div class="strip"><span class="tpill">' + task.type + '</span></div>' +
      '<div class="scroll" id="scroll">' + (tab === 'assignment' ? (task.format === 'cards' ? '<div class="card-doc" id="cardDoc"></div>' : task.html) : '<div class="solution-empty">' + esc(t('solutionEmpty')) + '</div>') + '</div></div>' +
      (isChat ? chatHtml(task) : '') + '</div>';
    stage.querySelectorAll('[data-tab]').forEach(function (b) {
      b.onclick = function () { tab = b.getAttribute('data-tab'); renderTask(); };
    });
    var sc = document.getElementById('scroll');
    if (tab === 'assignment' && task.format === 'cards') window.BO_CARDS.render(document.getElementById('cardDoc'), task, lightbox);
    sc.querySelectorAll('a[href]').forEach(function (a) { if (!a.target) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } });
    sc.querySelectorAll('img.custom-image-tool__image').forEach(function (img) { img.onclick = function () { lightbox(img.src); }; });
    if (isChat) bindChat(task);
  }

  function chatMsgHtml(m) {
    if (m.student) {
      var body = m.file
        ? (m.image ? '<div class="chat-element-message-images"><figure class="chat-element-message-images__item"><span class="chat-element-message-images__thumb"><img src="' + m.url + '" alt=""></span><span class="chat-element-message-images__name">' + esc(m.file) + '</span></figure></div>'
                   : '<span class="chat-element-message-file">' + I.file + esc(m.file) + '</span>')
        : '<span class="chat-element-message__text">' + esc(m.text) + '</span>';
      return '<div class="chat-element student"><div class="chat-element-container"><div class="chat-element__avatar--student">' + esc(t('teacher').charAt(0)) + '</div>' +
        '<div class="chat-element-message"><div><span class="chat-element-message__name">' + esc(t('teacher')) + '</span>' + body + '</div></div></div>' +
        '<span class="chat-element-message__date student">' + esc(t('today', { time: m.time })) + '</span></div>';
    }
    return '<div class="chat-element"><div class="chat-element-container"><img class="chat-element__avatar" src="assets/img/robot-avatar.png" alt="robot">' +
      '<div class="chat-element-message"><div><span class="chat-element-message__name">' + esc(m.name) + '</span><span class="chat-element-message__text">' + m.text + '</span></div></div></div>' +
      '<span class="chat-element-message__date">' + esc(t('today', { time: m.time })) + '</span></div>';
  }
  function chatHtml(task) {
    var list = task.chat.concat(chats[task.id] || []);
    return '<aside class="chat-layout__chat"><div class="h-12 flex-none"><div class="task-header h-12 flex gap-2 p-2"></div></div>' +
      '<div class="chat-layout__content"><div class="chat-container"><div class="chat" id="chatBox"><div class="chat-scroll"><div id="chatList">' + list.map(chatMsgHtml).join('') + '</div></div></div>' +
      '<input type="file" id="chatFile" multiple style="display:none">' +
      '<div class="composer-wrap"><div class="composer"><div class="composer__field"><textarea rows="1" class="composer__input" id="chatIn" placeholder="' + esc(t('chatPh')) + '" aria-label="' + esc(t('chatPh')) + '" style="height:20px"></textarea></div>' +
      '<div class="composer__bar"><div class="composer__anchor" id="attachAnchor"><button type="button" class="composer__attach" id="attachBtn">' + I.plus + '<span>' + esc(t('attach')) + '</span></button></div>' +
      '<div class="composer__emoji"><span class="composer__anchor" id="emoAnchor"><button type="button" class="composer__ghost" id="emoBtn" aria-label="' + esc(t('emoji')) + '">' + I.smile + '</button><span role="tooltip" class="composer__tip">' + esc(t('emoji')) + '</span></span></div>' +
      '<div class="composer__send-wrap"><button type="button" class="composer__send" id="sendBtn" aria-label="' + esc(t('send')) + '" disabled>' + I.arrowUp + '</button></div></div></div></div></div></div></aside>';
  }
  function now() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function pushChat(task, m) {
    (chats[task.id] = chats[task.id] || []).push(m);
    document.getElementById('chatList').insertAdjacentHTML('beforeend', chatMsgHtml(m));
  }
  function bindChat(task) {
    var inp = document.getElementById('chatIn'), send = document.getElementById('sendBtn'), file = document.getElementById('chatFile');
    function size() { inp.style.height = '20px'; inp.style.height = Math.min(160, inp.scrollHeight) + 'px'; send.disabled = !inp.value.trim(); }
    function doSend() { var v = inp.value.trim(); if (!v) return; pushChat(task, { student: true, text: v, time: now() }); inp.value = ''; size(); }
    inp.oninput = size;
    inp.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doSend(); } };
    send.onclick = doSend;
    document.getElementById('attachBtn').onclick = function (e) {
      e.stopPropagation();
      var a = document.getElementById('attachAnchor'), m = a.querySelector('.composer__menu');
      if (m) { m.remove(); return; }
      m = document.createElement('div'); m.className = 'composer__menu';
      m.innerHTML = '<button type="button" class="composer__menu-item" data-k="image">' + I.file + esc(t('attachImage')) + '</button><button type="button" class="composer__menu-item" data-k="file">' + I.file + esc(t('attachFile')) + '</button>';
      a.appendChild(m);
      m.querySelectorAll('button').forEach(function (b) {
        b.onclick = function () { file.accept = b.getAttribute('data-k') === 'image' ? 'image/*' : ''; m.remove(); file.click(); };
      });
    };
    file.onchange = function () {
      Array.prototype.forEach.call(file.files, function (f) {
        var img = /^image\//.test(f.type);
        pushChat(task, { student: true, file: f.name, image: img, url: img ? URL.createObjectURL(f) : '', time: now() });
      });
      file.value = '';
    };
    document.getElementById('emoBtn').onclick = function (e) {
      e.stopPropagation();
      var a = document.getElementById('emoAnchor'), p = a.querySelector('.emoji-pick');
      if (p) { p.remove(); return; }
      p = document.createElement('div'); p.className = 'emoji-pick';
      p.innerHTML = ['😀', '😂', '😊', '😍', '🤔', '😎', '👍', '👏', '🙌', '🔥', '🚀', '⭐', '💡', '✅', '❤️', '🎮'].map(function (x) { return '<button type="button">' + x + '</button>'; }).join('');
      a.appendChild(p);
      p.querySelectorAll('button').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); inp.value += b.textContent; size(); inp.focus(); }; });
    };
  }

  function lightbox(src) {
    var lb = document.createElement('div'); lb.className = 'qp-lightbox';
    lb.innerHTML = '<button class="qp-lightbox__close" aria-label="close">' + I.close + '</button><img class="qp-lightbox__img" src="' + esc(src) + '" alt="">';
    lb.onclick = function (e) { if (e.target === lb || e.target.closest('.qp-lightbox__close')) lb.remove(); };
    document.body.appendChild(lb);
  }

  /* ---------- QUIZ ---------- */
  function qstate(task) {
    return quizzes[task.id] = quizzes[task.id] || { phase: 'start', used: 0, idx: 0, ans: [], sent: [], deadline: 0, timeUp: false };
  }
  function attemptsText(n) { return n === 1 ? t('attempts1') : t('attemptsN', { n: n }); }
  function renderQuiz() {
    var task = T(), s = qstate(task);
    clearInterval(renderQuiz._timer);
    if (s.phase === 'run') return renderPlayer(task, s);
    var stage = document.getElementById('stage');
    document.querySelector('.rail').style.display = s.phase === 'done' ? 'none' : '';
    var left = task.quiz.attempts - s.used;
    var inner;
    if (s.phase === 'done') {
      var r = s.result;
      stage.innerHTML = '<div class="qr"><div class="qr__icon">' + I.check + '</div><h3 class="qr__title">' + esc(t('quizDoneTitle')) + '</h3>' +
        (s.timeUp ? '<p class="qr__sub">' + esc(t('quizTimeUp')) + '</p>' : (r.pct >= 50 ? '<p class="qr__sub">' + esc(t('quizGoal')) + '</p>' : '')) +
        '<div class="qr__stats"><div class="qr__stat"><span class="qr__lbl">' + esc(t('xpTotal')) + '</span><span class="qr__val">' + r.xp + '<span class="qr__gem"></span></span></div>' +
        '<div class="qr__stat"><span class="qr__lbl">' + esc(t('correctPct')) + '</span><span class="qr__val">' + r.pct + '%</span></div>' +
        '<div class="qr__stat"><span class="qr__lbl">' + esc(t('timeSpent')) + '</span><span class="qr__val">' + fmt(r.ms) + '</span></div></div>' +
        '<button type="button" class="qr__btn" id="qBack">' + esc(t('restart')) + '</button></div>';
      document.getElementById('qBack').onclick = function () { s.phase = 'start'; renderQuiz(); };
      return;
    } else {
      inner = '<h3 class="qs__title">' + esc(task.title) + '</h3><div class="qs__pills">' +
        '<div class="qs__pill">' + I.quizList + '<span class="qs__pill-text">' + esc(t('total')) + ' <strong class="qs__pill-accent qs__pill-accent--blue">' + esc(t('questions', { n: task.quiz.questions.length })) + '</strong></span></div>' +
        (task.quiz.timeLimit ? '<div class="qs__pill">' + I.clock + '<span class="qs__pill-text">' + esc(t('timeLimit')) + ' <strong class="qs__pill-accent qs__pill-accent--green">' + esc(t('minutes', { n: task.quiz.timeLimit })) + '</strong></span></div>' : '') +
        '<div class="qs__pill">' + I.heart + '<span class="qs__pill-text">' + esc(t('attempts')) + ' <strong class="qs__pill-accent qs__pill-accent--red">' + esc(attemptsText(left)) + '</strong></span></div></div>' +
        '<button type="button" class="qs__btn" id="qStart"' + (left <= 0 ? ' disabled' : '') + '>' + esc(t('startQuiz')) + '</button>' +
        (left <= 0 ? '<p class="qs__note">' + esc(t('noAttempts')) + '</p>' : '');
    }
    stage.innerHTML = '<div class="quiz-player-layout" style="flex:1"><div style="flex:1;overflow:auto"><div class="qs__inner">' + inner + '</div></div></div>';
    var st = document.getElementById('qStart');
    if (st) st.onclick = function () {
      var q = task.quiz;
      s.used++; s.phase = 'run'; s.idx = 0; s.timeUp = false; s.sent = q.questions.map(function () { return false; });
      s.ans = q.questions.map(function (qq) {
        if (qq.type === 'sort' || qq.type === 'connect') return qq.options.map(function (_, i) { return i; });
        if (qq.type === 'multi') return [];
        if (qq.type === 'text') return '';
        return null;
      });
      s.started = Date.now();
      s.deadline = q.timeLimit ? s.started + q.timeLimit * 60000 : 0;
      renderQuiz();
    };
  }
  /* Score of the sent answers against the key in the lesson data. Only the totals are shown, never which answer is right. */
  function norm(x) { return String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function isRight(q, a) {
    var k = q.key;
    if (k === undefined || k === null) return false;
    if (q.type === 'single') return a === k;
    if (q.type === 'multi') return a.length === k.length && k.every(function (x) { return a.indexOf(x) >= 0; });
    if (q.type === 'sort' || q.type === 'connect') return a.join(',') === k.join(',');
    if (q.type === 'text') return k.some(function (w) { return norm(a).indexOf(norm(w)) >= 0; });
    return false;
  }
  function finishQuiz(task, s, timeUp) {
    clearInterval(renderQuiz._timer);
    var qs = task.quiz.questions, ok = 0;
    qs.forEach(function (q, i) { if (s.sent[i] && isRight(q, s.ans[i])) ok++; });
    s.result = { xp: ok, pct: Math.round(ok / qs.length * 100), ms: Date.now() - (s.started || Date.now()) };
    s.phase = 'done'; s.timeUp = !!timeUp;
    B.lmsSend('progress', { quiz: task.id, answered: s.sent.filter(Boolean).length, total: qs.length, percent: s.result.pct });
    renderQuiz();
  }
  /* "No entregaste la tarea": leaving a quiz that was started and not finished (screenshot 70). */
  function leaveModal(task, s, target) {
    var m = document.createElement('div'); m.className = 'pf-modal';
    m.innerHTML = '<div class="pf-modal__box" role="dialog" aria-modal="true"><button type="button" class="pf-modal__x" aria-label="close">' + I.close + '</button>' +
      '<div class="pf-modal__icon">!!</div><h3 class="pf-modal__title">' + esc(t('notSentTitle')) + '</h3><p class="pf-modal__text">' + esc(t('notSentText')) + '</p>' +
      '<div class="pf-modal__btns"><button type="button" class="pf-modal__send" id="mSend">' + I.check + '<span>' + esc(t('sendTask')) + '</span></button>' +
      '<button type="button" class="pf-modal__more" id="mMore">' + esc(t('moreInfo')) + '</button></div></div>';
    document.body.appendChild(m);
    function close() { m.remove(); }
    m.onclick = function (e) { if (e.target === m || e.target.closest('.pf-modal__x')) close(); };
    m.querySelector('#mSend').onclick = function () { close(); finishQuiz(task, s, false); };
    m.querySelector('#mMore').onclick = function () { close(); go(target, true); };
  }
  function fmt(ms) { var x = Math.max(0, Math.ceil(ms / 1000)); return ('0' + Math.floor(x / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  function answered(q, a) {
    if (q.type === 'single') return a !== null && a !== undefined;
    if (q.type === 'multi') return a.length > 0;
    if (q.type === 'text') return !!String(a).trim();
    return true;
  }
  function pill(q) { return { single: t('pSingle'), multi: t('pMulti'), sort: t('pSort'), connect: t('pConnect'), text: t('pText') }[q.type] || ''; }

  function renderPlayer(task, s) {
    var qs = task.quiz.questions, q = qs[s.idx], a = s.ans[s.idx], sent = s.sent[s.idx];
    var stage = document.getElementById('stage');
    var side = '<div class="quiz-sidebar"><div class="quiz-sidebar__progress-card"><div class="quiz-sidebar__progress-left"><span class="quiz-sidebar__progress-label">' +
      esc(t('nOfT', { n: s.idx + 1, t: qs.length })) + '</span><div class="quiz-sidebar__progress-bar"><div class="quiz-sidebar__progress-fill" style="width:' + ((s.idx + 1) / qs.length * 100) + '%"></div></div></div>' +
      (s.deadline ? '<div class="quiz-sidebar__timer" id="qTimer">' + I.clock.replace('<svg ', '<svg class="quiz-sidebar__timer-icon" ') + '<span class="quiz-sidebar__timer-value" id="qTime">' + fmt(s.deadline - Date.now()) + '</span></div>' : '') +
      '</div><div class="quiz-sidebar__questions">' + qs.map(function (qq, i) {
        var cls = 'quiz-sidebar__question-item' + (i === s.idx ? ' quiz-sidebar__question-item--active' : (i + 1 !== s.idx && i < qs.length - 1 ? ' quiz-sidebar__question-item--separator' : ''));
        return '<button type="button" class="' + cls + '" data-q="' + i + '"><span class="quiz-sidebar__question-circle"><span class="quiz-sidebar__question-number">' + (i + 1) + '</span>' +
          (s.sent[i] ? '<span class="quiz-sidebar__question-check">' + I.check + '</span>' : '') + '</span><span class="quiz-sidebar__question-text">' + esc(qq.q) + '</span></button>';
      }).join('') + '</div></div>';

    var body = '';
    if (q.type === 'single') {
      body = '<div class="qp-single">' + q.options.map(function (o, i) {
        var sel = a === i;
        return '<div class="qp-single__option' + (sel ? ' qp-single__option--selected' : '') + '" data-o="' + i + '"><span class="qp-single__radio">' + (sel ? '<span class="qp-single__radio-dot"></span>' : '') + '</span><span class="qp-single__label">' + esc(o) + '</span></div>';
      }).join('') + '</div>';
    } else if (q.type === 'multi') {
      body = '<div class="qp-multi">' + q.options.map(function (o, i) {
        var sel = a.indexOf(i) >= 0;
        return '<div class="qp-multi__option' + (sel ? ' qp-multi__option--selected' : '') + '" data-o="' + i + '"><div class="qp-multi__indicator">' + (sel ? I.check : '') + '</div><span class="qp-multi__label">' + esc(o) + '</span></div>';
      }).join('') + '</div>';
    } else if (q.type === 'sort') {
      body = '<div class="qp-sort"><p class="qp-sort__hint">' + esc(t('sortHint')) + '</p><div class="qp-sort__list" id="sortList">' + a.map(function (oi, pos) {
        return '<div class="qp-sort__item" draggable="true" data-pos="' + pos + '"><span class="qp-sort__handle">' + I.grip + '</span><span class="qp-sort__index">' + (pos + 1) + '</span><span class="qp-sort__text">' + esc(q.options[oi]) + '</span></div>';
      }).join('') + '</div></div>';
    } else if (q.type === 'connect') {
      body = '<div class="qp-connect">' + q.left.map(function (l, i) {
        return '<div class="qp-connect__row"><div class="qp-connect__card"><span class="qp-connect__text">' + esc(l) + '</span></div><span class="qp-connect__arrow">' + I.swap + '</span>' +
          '<div class="qp-connect__card qp-connect__card--draggable" draggable="true" data-pos="' + i + '"><span class="qp-connect__drag-handle">' + I.grip + '</span><span class="qp-connect__text">' + esc(q.options[a[i]]) + '</span></div></div>';
      }).join('') + '</div>';
    } else if (q.type === 'text') {
      body = '<div><textarea class="qp-text-input__area" id="qText" placeholder="' + esc(t('textPh')) + '"' + (sent ? ' disabled' : '') + '>' + esc(a) + '</textarea></div>';
    }
    var media = q.img ? '<button type="button" class="qp-question-area__media" id="qMedia"><img src="' + esc(q.img) + '" alt="" class="qp-question-area__img"></button>' : '';
    var last = s.idx === qs.length - 1, allSent = s.sent.every(Boolean);
    var action;
    if (allSent) action = '<button type="button" class="quiz-navbar__btn quiz-navbar__btn--finish" id="qFinish">' + esc(t('finish')) + '</button>';
    else if (sent) action = '';
    else if (answered(q, a)) action = '<button type="button" class="quiz-navbar__btn quiz-navbar__btn--submit" id="qSubmit"><span>' + esc(t('submit')) + '</span></button>';
    else action = '<button type="button" class="quiz-navbar__btn quiz-navbar__btn--prompt" disabled>' + esc(t('answerQ')) + '</button>';

    stage.innerHTML = '<div class="quiz-wrap"><div class="quiz-player-layout__sidebar">' + side + '</div>' +
      '<div class="quiz-player-layout__main"><div class="quiz-player-layout__content"><div class="qp-question-area"><div class="qp-question-area__inner' + (sent ? ' qp-locked' : '') + '">' +
      '<div class="qp-question-area__pills"><span class="qp-question-area__pill">' + (s.idx + 1) + '</span><span class="qp-question-area__pill">' + esc(pill(q)) + '</span></div>' +
      (q.desc ? '<p class="qp-question-area__description">' + esc(q.desc) + '</p>' : '') +
      '<h2 class="qp-question-area__question">' + esc(q.q) + '</h2><div class="qp-question-area__row">' + body + media + '</div></div></div></div>' +
      '<div class="quiz-player-layout__navbar"><div class="quiz-navbar"><div class="quiz-navbar__group">' +
      '<button type="button" class="quiz-navbar__btn quiz-navbar__btn--icon" id="qPrev"' + (s.idx === 0 ? ' disabled' : '') + '>' + I.arrowLeft + '</button>' +
      '<button type="button" class="quiz-navbar__btn quiz-navbar__btn--next" id="qNext"' + (last ? ' disabled' : '') + '>' + I.arrowRight + '</button>' + action +
      '</div></div></div></div></div>';

    function rerender() { renderPlayer(task, s); }
    stage.querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { s.idx = +b.getAttribute('data-q'); rerender(); }; });
    document.getElementById('qPrev').onclick = function () { if (s.idx > 0) { s.idx--; rerender(); } };
    document.getElementById('qNext').onclick = function () { if (!last) { s.idx++; rerender(); } };
    if (document.getElementById('qMedia')) document.getElementById('qMedia').onclick = function () { lightbox(q.img); };
    var sub = document.getElementById('qSubmit');
    if (sub) sub.onclick = function () {
      s.sent[s.idx] = true;
      var nxt = -1;
      for (var k = 1; k <= qs.length; k++) { var j = (s.idx + k) % qs.length; if (!s.sent[j]) { nxt = j; break; } }
      if (nxt >= 0) s.idx = nxt;
      rerender();
    };
    var fin = document.getElementById('qFinish');
    if (fin) fin.onclick = function () { finishQuiz(task, s, false); };

    if (!sent) {
      if (q.type === 'single') stage.querySelectorAll('.qp-single__option').forEach(function (o) { o.onclick = function () { s.ans[s.idx] = +o.getAttribute('data-o'); rerender(); }; });
      if (q.type === 'multi') stage.querySelectorAll('.qp-multi__option').forEach(function (o) {
        o.onclick = function () { var i = +o.getAttribute('data-o'), p = a.indexOf(i); if (p >= 0) a.splice(p, 1); else a.push(i); rerender(); };
      });
      if (q.type === 'text') {
        var ta = document.getElementById('qText');
        ta.oninput = function () {
          var had = answered(q, s.ans[s.idx]); s.ans[s.idx] = ta.value;
          if (had !== answered(q, ta.value)) { var pos = ta.selectionStart; rerender(); var n = document.getElementById('qText'); n.focus(); n.setSelectionRange(pos, pos); }
        };
      }
      if (q.type === 'sort') dnd(stage.querySelectorAll('.qp-sort__item'), 'qp-sort__item--dragging', 'qp-sort__item--over', function (from, to) {
        var it = a.splice(from, 1)[0]; a.splice(to, 0, it); rerender();
      });
      if (q.type === 'connect') dnd(stage.querySelectorAll('.qp-connect__card--draggable'), 'qp-connect__card--dragging', 'qp-connect__card--over', function (from, to) {
        var tmp = a[from]; a[from] = a[to]; a[to] = tmp; rerender();
      });
    }
    if (s.deadline) {
      renderQuiz._timer = setInterval(function () {
        var left = s.deadline - Date.now(), el = document.getElementById('qTime');
        if (el) { el.textContent = fmt(left); document.getElementById('qTimer').classList.toggle('quiz-sidebar__timer--warning', left < 60000); }
        if (left <= 0) finishQuiz(task, s, true);
      }, 250);
    }
  }
  /* HTML5 drag & drop + pointer fallback for touch screens */
  function dnd(items, dragCls, overCls, onDrop) {
    var from = -1;
    items.forEach(function (el) {
      el.addEventListener('dragstart', function (e) { from = +el.getAttribute('data-pos'); el.classList.add(dragCls); try { e.dataTransfer.setData('text/plain', String(from)); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} });
      el.addEventListener('dragend', function () { el.classList.remove(dragCls); items.forEach(function (o) { o.classList.remove(overCls); }); });
      el.addEventListener('dragover', function (e) { e.preventDefault(); el.classList.add(overCls); });
      el.addEventListener('dragleave', function () { el.classList.remove(overCls); });
      el.addEventListener('drop', function (e) { e.preventDefault(); var to = +el.getAttribute('data-pos'); if (from >= 0 && from !== to) onDrop(from, to); from = -1; });
      el.addEventListener('touchstart', function () { from = +el.getAttribute('data-pos'); el.classList.add(dragCls); }, { passive: true });
      el.addEventListener('touchend', function (e) {
        el.classList.remove(dragCls);
        var tch = e.changedTouches[0], tgt = document.elementFromPoint(tch.clientX, tch.clientY);
        var over = tgt && tgt.closest('[data-pos]');
        if (over && from >= 0) { var to = +over.getAttribute('data-pos'); if (to !== from) onDrop(from, to); }
        from = -1;
      });
    });
  }

  load();
})();
