/* Back office copy · Courses list → course page (Lessons / Assignments). Hash routes:
   #/courses · #/course/<id> · #/course/<id>/assignments[/<lessonId>]   (also ?course=<id>) */
(function () {
  'use strict';
  var B = window.BO, t = B.t, I = B.I, esc = B.esc;
  var view = document.getElementById('view');
  var filters = { q: '', lang: '', year: '', branch: '', global: '', noInternal: false };
  var openModules = {};
  var openAcc = { inClass: true, homework: true, guides: true };
  /* flag next to "Language" on the course card; languages without one show the grey "?" badge, as in the screenshots */
  var FLAGS = { English: '<svg class="flag" viewBox="0 0 60 30" aria-hidden="true"><clipPath id="fgb"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath>' +
    '<path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" clip-path="url(#fgb)" stroke="#C8102E" stroke-width="4"/>' +
    '<path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>' };

  /* ---------- frame ---------- */
  function frame() {
    document.documentElement.lang = B.lang;
    document.getElementById('rail').innerHTML =
      '<div class="bo-logo">k</div><div class="dash"></div><nav>' +
      '<a class="ri" title="Users">' + I.user + '</a>' +
      '<a class="ri on" href="' + B.link('index.html', {}) + '#/courses" title="' + esc(t('courses')) + '">' + I.book + '</a>' +
      '<a class="ri" title="Lessons">' + I.book2 + '</a>' +
      '<a class="ri" title="Groups">' + I.users + '</a>' +
      '<a class="ri" title="Teachers">' + I.cap + '</a>' +
      '</nav><div class="bottom">' + I.user + '</div>';
    document.getElementById('top').innerHTML =
      '<button title="Notifications">' + I.bell + '</button>' +
      '<button title="Report a bug">' + I.bug + '</button>' +
      '<button id="langBtn" title="' + esc(t('language')) + '">' + I.translate + '<span class="lang-tag">' + B.lang.toUpperCase() + '</span></button>' +
      '<button title="Platform">' + I.monitor + '</button>' +
      '<button title="Log out">' + I.logout + '</button>';
    /* language menu: English, Español (LatAm), Português (Brasil), Italiano, Polski. FLAGS (course card): only the ones seen in the screenshots (English: Vibe Coding 2328) */
    var LANG_NAMES = { en: 'English', es: 'Español (LatAm)', pt: 'Português (Brasil)', it: 'Italiano', pl: 'Polski' };
    document.getElementById('langBtn').onclick = function (e) {
      e.stopPropagation();
      var old = document.querySelector('.lang-menu'); if (old) { old.remove(); return; }
      var r = this.getBoundingClientRect(), m = document.createElement('div');
      m.className = 'lang-menu'; m.style.right = Math.max(8, window.innerWidth - r.right - 40) + 'px';
      m.innerHTML = B.LANGS.map(function (l) { return '<button data-l="' + l + '"' + (l === B.lang ? ' class="cur"' : '') + '>' + LANG_NAMES[l] + '</button>'; }).join('');
      document.body.appendChild(m);
      m.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var l = b.getAttribute('data-l'); if (l !== B.lang) B.switchLang(l); else m.remove(); }; });
    };
    document.addEventListener('click', function () { var m = document.querySelector('.lang-menu'); if (m) m.remove(); });
    var fab = document.getElementById('topFab');
    fab.innerHTML = I.arrowUp;
    fab.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
    window.addEventListener('scroll', function () { fab.classList.toggle('show', window.scrollY > 300); });
    if (B.DEV) {
      var d = document.createElement('div'); d.className = 'dev-bar';
      d.innerHTML = 'DEV · lang=' + B.lang + ' <button id="devReset">reset progress</button>';
      document.body.appendChild(d);
      document.getElementById('devReset').onclick = function () { B.STORE.del('visited'); toast('progress cleared'); };
    }
  }
  function toast(msg) {
    var el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }

  /* ---------- courses list ---------- */
  function filtered() {
    var q = filters.q.trim().toLowerCase();
    return (window.BO_COURSES || []).filter(function (c) {
      if (q && String(c.id).indexOf(q) < 0 && c.title.toLowerCase().indexOf(q) < 0) return false;
      if (filters.lang && c.language !== filters.lang) return false;
      if (filters.year && String(c.year) !== filters.year) return false;
      if (filters.branch && c.branch !== filters.branch) return false;
      if (filters.global && String(!!c.global) !== filters.global) return false;
      if (filters.noInternal && c.internalName) return false;
      return true;
    });
  }
  function rowsHtml() {
    var list = filtered();
    if (!list.length) return '<tr class="empty"><td colspan="7">' + esc(t('noData')) + '</td></tr>';
    return list.map(function (c) {
      return '<tr><td>' + c.id + '</td><td class="lnk"><a href="#/course/' + c.id + '">' + esc(c.title) + '</a></td><td>' + esc(c.branch) +
        '</td><td>' + esc(c.internalName) + '</td><td>' + (c.active ? t('yes') : t('no')) + '</td><td>' + c.lessons + '</td><td>' + esc(c.changeDate) + '</td></tr>';
    }).join('');
  }
  function footHtml() {
    var n = filtered().length;
    return '<span>' + esc(t('itemsPerPage')) + '</span><span class="sel">10 ' + I.chevDown + '</span><span>' +
      esc(t('rangeOf', { a: n ? 1 : 0, b: n, n: n })) + '</span><span class="pg">' + I.arrowLeft + I.arrowRight + '</span>';
  }
  function uniq(key) {
    var s = {}; (window.BO_COURSES || []).forEach(function (c) { s[c[key]] = 1; }); return Object.keys(s);
  }
  function opt(list, cur) { return list.map(function (v) { return '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join(''); }
  function renderCourses() {
    document.title = t('courses');
    view.innerHTML =
      '<h1 class="bo-h1">' + esc(t('courses')) + '</h1>' +
      '<div class="card bo-table"><table><thead><tr><th style="width:56px">' + t('colId') + '</th><th>' + t('colTitle') + '</th><th style="width:150px">' + t('colBranch') +
      '</th><th style="width:270px">' + t('colInternal') + '</th><th style="width:70px">' + t('colActive') + '</th><th style="width:170px">' + t('colLessons') +
      '</th><th style="width:170px">' + t('colChange') + '</th></tr></thead><tbody id="rows">' + rowsHtml() + '</tbody></table>' +
      '<div class="bo-foot" id="foot">' + footHtml() + '</div></div>' +
      '<button class="fab-filter" id="fab" title="' + esc(t('filter')) + '">' + I.filter + '</button>' +
      '<aside class="drawer" id="drawer"><div class="drawer-h"><span>' + esc(t('filter')) + '</span><button id="dClose">' + I.close + '</button></div>' +
      '<div class="drawer-b">' +
      '<label class="fld">' + I.search + '<input id="fq" placeholder="' + esc(t('searchPh')) + '" value="' + esc(filters.q) + '" autocomplete="off"></label>' +
      '<label class="fld"><select id="fl"><option value="">' + esc(t('courseLanguage')) + '</option>' + opt(uniq('language'), filters.lang) + '</select><span class="chev">' + I.chevDown + '</span></label>' +
      '<label class="fld"><select id="fy"><option value="">' + esc(t('creationYear')) + '</option>' + opt(uniq('year'), filters.year) + '</select><span class="chev">' + I.chevDown + '</span></label>' +
      '<label class="fld"><select id="fb"><option value="">' + esc(t('businessBranch')) + '</option>' + opt(uniq('branch'), filters.branch) + '</select><span class="chev">' + I.chevDown + '</span></label>' +
      '<label class="fld"><select id="fg"><option value="">' + esc(t('courseGlobal')) + '</option><option value="true"' + (filters.global === 'true' ? ' selected' : '') + '>' + t('yes') + '</option><option value="false"' + (filters.global === 'false' ? ' selected' : '') + '>' + t('no') + '</option></select><span class="chev">' + I.chevDown + '</span></label>' +
      '<label class="chk"><input type="checkbox" id="fn"' + (filters.noInternal ? ' checked' : '') + '> ' + esc(t('withoutInternal')) + '</label>' +
      '<button class="btn-blue" id="fr">' + esc(t('resetFilters')) + '</button>' +
      '</div></aside>';
    var drawer = document.getElementById('drawer');
    function refresh() { document.getElementById('rows').innerHTML = rowsHtml(); document.getElementById('foot').innerHTML = footHtml(); }
    document.getElementById('fab').onclick = function () { drawer.classList.add('open'); setTimeout(function () { document.getElementById('fq').focus(); }, 230); };
    document.getElementById('dClose').onclick = function () { drawer.classList.remove('open'); };
    document.getElementById('fq').oninput = function (e) { filters.q = e.target.value; refresh(); };
    document.getElementById('fq').onkeydown = function (e) {
      if (e.key === 'Enter') { var l = filtered(); if (l.length === 1) location.hash = '#/course/' + l[0].id; }
    };
    [['fl', 'lang'], ['fy', 'year'], ['fb', 'branch'], ['fg', 'global']].forEach(function (p) {
      document.getElementById(p[0]).onchange = function (e) { filters[p[1]] = e.target.value; refresh(); };
    });
    document.getElementById('fn').onchange = function (e) { filters.noInternal = e.target.checked; refresh(); };
    document.getElementById('fr').onclick = function () { filters = { q: '', lang: '', year: '', branch: '', global: '', noInternal: false }; renderCourses(); document.getElementById('drawer').classList.add('open'); };
  }

  /* ---------- course page ---------- */
  function regEntry(id) { return (window.BO_COURSES || []).filter(function (c) { return String(c.id) === String(id); })[0]; }
  function ensureCourse(id) {
    var reg = regEntry(id);
    if (!reg) return Promise.reject(new Error('Course ' + id + ' is not in courses/registry.js'));
    if (window.BO_COURSE_DATA && window.BO_COURSE_DATA[id]) return Promise.resolve(window.BO_COURSE_DATA[id]);
    return B.loadScript(reg.folder + 'course.js').then(function () { return window.BO_COURSE_DATA[id]; });
  }
  function ensureLesson(course, lesson) {
    if (!lesson.file) return Promise.resolve(null);
    if (window.BO_LESSON_DATA && window.BO_LESSON_DATA[lesson.id]) return Promise.resolve(window.BO_LESSON_DATA[lesson.id]);
    return B.loadScript(regEntry(course.id).folder + lesson.file).then(function () { return window.BO_LESSON_DATA[lesson.id]; });
  }
  function allLessons(c) {
    var out = []; c.modules.forEach(function (m) { (m.lessons || []).forEach(function (l) { out.push(l); }); }); return out;
  }
  function platformUrl(courseId, lessonId, task) {
    return B.link('platform.html', { course: courseId, lesson: lessonId, task: task || 1 });
  }

  function renderCourse(id, tab, lessonId) {
    view.innerHTML = '';
    ensureCourse(id).then(function (c) {
      document.title = c.title;
      var f = c.fields;
      view.innerHTML =
        '<div class="card course-card"><div><h2 class="course-title">' + esc(c.title) + ' <button id="cp" title="Copy">' + I.copy + '</button></h2>' +
        '<div class="pills"><span class="pill green">' + esc(t('active')) + '</span>' + (c.tag ? '<span class="pill yellow">' + esc(c.tag) + '</span>' : '') + '</div>' +
        '<div class="facts">' +
        '<div>' + I.user + '<span><b>' + t('fBranch') + ':</b> ' + esc(f.branch) + '</span></div>' +
        '<div>' + I.translate + '<span class="nw"><b>' + t('fLanguage') + ':</b> ' + esc(f.language) + (FLAGS[f.language] || '<span class="q">?</span>') + '</span></div>' +
        '<div>' + I.globe + '<span><b>' + t('fType') + ':</b> ' + esc(B.tv(f.type)) + '</span></div>' +
        '<div>' + I.users + '<span><b>' + t('fLessons') + ':</b> ' + f.lessons + '</span></div>' +
        '<div>' + I.users + '<span><b>' + t('fModules') + ':</b> ' + f.modules + '</span></div>' +
        '<div>' + I.globe + '<span><b>' + t('fGroup') + ':</b> ' + esc(f.group) + '</span></div>' +
        '<div>' + I.globe + '<span><b>' + t('fSet') + ':</b> ' + esc(f.set) + '</span></div>' +
        '<div>' + I.userPlus + '<span><b>' + t('fOverbooking') + ':</b> ' + (f.overbooking ? t('yes') : t('obNone')) + '</span></div>' +
        '<div>' + I.cert + '<span><b>' + t('fCert') + ':</b> ' + esc(f.cert) + '</span></div>' +
        '<div>' + I.cert + '<span><b>' + t('fIntCert') + ':</b> ' + esc(f.intCert) + '</span></div>' +
        '</div></div>' + (c.cover ? '<div class="cover"><img src="' + esc(c.cover) + '" alt=""></div>' : '') + '</div>' +
        '<div class="tabs"><a class="tab' + (tab === 'lessons' ? ' on' : '') + '" href="#/course/' + c.id + '">' + I.folder + t('tabLessons') + '</a>' +
        '<a class="tab' + (tab === 'assignments' ? ' on' : '') + '" href="#/course/' + c.id + '/assignments' + (lessonId ? '/' + lessonId : '') + '">' + I.bookOpen + t('tabAssignments') + '</a></div>' +
        '<div id="tabBody"></div>';
      document.getElementById('cp').onclick = function () {
        try { navigator.clipboard.writeText(c.title); } catch (e) {}
        toast(t('copied'));
      };
      if (tab === 'lessons') renderLessons(c); else renderAssignments(c, lessonId);
    }).catch(function (e) { view.innerHTML = '<div class="err">' + esc(e.message) + '</div>'; });
  }

  function renderLessons(c) {
    var body = document.getElementById('tabBody');
    var rows = c.modules.map(function (m, i) {
      var open = !!openModules[m.id];
      var h = '<tr class="mod-row' + (i % 2 ? ' alt' : '') + '"><td style="width:70px">' + esc(m.shownId != null ? m.shownId : m.id) + '</td><td style="width:210px">' + esc(m.title) + '</td><td style="width:90px">' + m.n +
        '</td><td></td><td></td><td style="width:150px;text-align:center"><button class="act" data-mod="' + m.id + '">' + (open ? I.dblDown : I.dblRight) + '</button></td></tr>';
      if (open) {
        var inner;
        if (m.lessons && m.lessons.length) {
          inner = m.lessons.map(function (l) {
            var title = l.file
              ? '<a href="' + platformUrl(c.id, l.id, 1) + '">' + esc(l.title) + '</a>'
              : '<button class="na" data-na="1" title="' + esc(t('notInCopy')) + '">' + esc(l.title) + '</button>';
            return '<tr><td style="width:90px">' + esc(l.shownId != null ? l.shownId : l.id) + '</td><td style="width:50px">' + l.n + '</td><td class="lt">' + title + '</td><td class="c">' + esc(l.topic || '') +
              '</td><td class="c">' + esc(l.type) + '</td><td class="c" style="width:150px"><span class="bugi" title="Report">' + I.bug + '</span></td></tr>';
          }).join('');
        } else {
          inner = '<tr class="sub-empty"><td colspan="6">' + esc(t('notInCopyModule')) + '</td></tr>';
        }
        h += '<tr class="sub-wrap"><td colspan="6"><table class="sub"><thead><tr><th>' + t('mId') + '</th><th>' + t('mNum') + '</th><th class="c">' + t('lTitle') +
          '</th><th class="c">' + t('lTopic') + '</th><th class="c">' + t('lType') + '</th><th class="c">' + t('mActions') + '</th></tr></thead><tbody>' + inner + '</tbody></table></td></tr>';
      }
      return h;
    }).join('');
    body.innerHTML = '<div class="card modules"><div class="sec-title">' + esc(t('modules')) + '</div><div class="bo-table"><table><thead><tr><th>' + t('mId') + '</th><th>' + t('mTitle') +
      '</th><th>' + t('mNum') + '</th><th style="text-align:center">' + t('mSkills') + '</th><th style="text-align:center">' + t('mReview') + '</th><th style="text-align:center">' + t('mActions') +
      '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
    body.querySelectorAll('[data-mod]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-mod'); openModules[id] = !openModules[id]; renderLessons(c); };
    });
    body.querySelectorAll('[data-na]').forEach(function (b) { b.onclick = function () { toast(t('notInCopy')); }; });
  }

  function yn(v) { return '<span class="' + (v ? 'ok' : 'ko') + '">' + (v ? I.check : I.cross) + '</span>'; }
  function accHtml(key, title, head, rows) {
    return '<div class="card acc' + (openAcc[key] ? '' : ' closed') + '" data-acc="' + key + '"><button class="acc-h">' + esc(title) + I.chevUp + '</button>' +
      '<div class="acc-b"><div class="bo-table"><table><thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody></table></div></div></div>';
  }
  function renderAssignments(c, lessonId) {
    var body = document.getElementById('tabBody');
    var lessons = allLessons(c);
    var cur = lessons.filter(function (l) { return String(l.id) === String(lessonId); })[0];
    var aHead = ['aNumber', 'aId', 'aTitle', 'aType', 'aTheory', 'aProject', 'aAdd', 'aFinal', 'aMax', 'aChange'].map(function (k) { return '<th>' + t(k) + '</th>'; }).join('');
    var gHead = '<th style="width:120px">' + t('aId') + '</th><th>' + t('gTitle') + '</th>';
    function draw(ld) {
      var empty10 = '<tr class="empty"><td colspan="10">' + esc(cur && !cur.file ? t('notInCopyLesson') : t('noData')) + '</td></tr>';
      /* a.n is the task position in the platform; rows marked hw are listed under homework with their own numbering;
         a.num, when present, is the NÚMERO the BO shows (it can skip values, as in Code & Game lvl 2) */
      function row(a, num) {
        return '<tr><td>' + (a.num != null ? a.num : num) + '</td><td>' + esc(a.shownId != null ? a.shownId : a.id) + '</td><td class="lnk"><a href="' + platformUrl(c.id, ld.id, a.n) + '">' + esc(a.title) + '</a></td><td>' + a.type + '</td><td>' + yn(a.theory) +
          '</td><td>' + yn(a.project) + '</td><td>' + yn(a.add) + '</td><td>' + yn(a.final) + '</td><td>' + a.max + '</td><td>' + esc(a.date) + '</td></tr>';
      }
      var inList = ld ? ld.inClass.filter(function (a) { return !a.hw; }) : [], hwList = ld ? ld.inClass.filter(function (a) { return a.hw; }) : [];
      var inRows = inList.length ? inList.map(function (a, i) { return row(a, i + 1); }).join('') : empty10;
      var hwRows = hwList.length ? hwList.map(function (a, i) { return row(a, i + 1); }).join('') : '<tr class="empty"><td colspan="10">' + esc(t('noData')) + '</td></tr>';
      var gRows = ld && ld.guides.length ? '' : '<tr class="empty"><td colspan="2">' + esc(t('noData')) + '</td></tr>';
      body.innerHTML =
        '<div class="lesson-sel" id="lsel">' + (cur ? '<span class="lbl">' + esc(t('lesson')) + '</span>' : '') +
        '<div class="fld" id="lselBtn">' + (cur ? '<span class="v">' + esc(cur.title) + '</span>' : '<span class="ph">' + esc(t('lesson')) + '</span>') + '<span class="chev">' + I.chevDown + '</span></div></div>' +
        accHtml('inClass', t('inClass'), aHead, inRows) +
        accHtml('homework', t('homework'), aHead, hwRows) +
        accHtml('guides', t('guides'), gHead, gRows);
      document.getElementById('lselBtn').onclick = function (e) {
        e.stopPropagation();
        var box = document.getElementById('lsel'), m = box.querySelector('.menu');
        if (m) { m.remove(); return; }
        m = document.createElement('div'); m.className = 'menu';
        m.innerHTML = lessons.map(function (l) { return '<button data-l="' + l.id + '"' + (cur && cur.id === l.id ? ' class="cur"' : '') + '>' + esc(l.title) + '</button>'; }).join('');
        box.appendChild(m);
        m.querySelectorAll('button').forEach(function (b) { b.onclick = function () { location.hash = '#/course/' + c.id + '/assignments/' + b.getAttribute('data-l'); }; });
      };
      body.querySelectorAll('[data-acc]').forEach(function (a) {
        a.querySelector('.acc-h').onclick = function () { var k = a.getAttribute('data-acc'); openAcc[k] = !openAcc[k]; a.classList.toggle('closed', !openAcc[k]); };
      });
    }
    if (cur && cur.file) ensureLesson(c, cur).then(draw).catch(function (e) { body.innerHTML = '<div class="err">' + esc(e.message) + '</div>'; });
    else draw(null);
  }
  document.addEventListener('click', function () { var m = document.querySelector('.lesson-sel .menu'); if (m) m.remove(); });

  /* ---------- router ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, '').split('/');
    window.scrollTo(0, 0);
    if (h[0] === 'course' && h[1]) {
      renderCourse(h[1], h[2] === 'assignments' ? 'assignments' : 'lessons', h[3]);
      B.markVisited('bo:course:' + h[1]);
    } else renderCourses();
  }
  frame();
  if (!location.hash && B.Q.get('course')) location.hash = '#/course/' + B.Q.get('course') + (B.Q.get('tab') === 'assignments' ? '/assignments' + (B.Q.get('lesson') ? '/' + B.Q.get('lesson') : '') : '');
  window.addEventListener('hashchange', route);
  route();
  B.lmsSend('ready', {});
})();
