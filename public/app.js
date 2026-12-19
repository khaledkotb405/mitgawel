(function () {
  var SESSION_KEY = 'mtjawel_session_v1';
  var stateEl = document.getElementById('state');
  var errorEl = document.getElementById('error');
  var homeEl = document.getElementById('home');
  var viewerEl = document.getElementById('viewer');
  var frameEl = document.getElementById('frame');
  var currentEl = document.getElementById('current');
  var inputEl = document.getElementById('url');

  var sessionId = null;
  var stack = [];
  var pos = -1;

  function setState(text, cls) {
    stateEl.textContent = text;
    stateEl.className = 'state' + (cls ? ' ' + cls : '');
  }
  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
  }
  function clearError() { errorEl.hidden = true; errorEl.textContent = ''; }

  function api(path) {
    return fetch(path, { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' -> ' + r.status);
      return r.text();
    });
  }

  function ensureSession() {
    if (sessionId) return Promise.resolve(sessionId);
    var saved = localStorage.getItem(SESSION_KEY);
    var check = saved
      ? api('/sessionexists?id=' + encodeURIComponent(saved)).then(function (res) {
          return res.trim() === 'exists' ? saved : null;
        }).catch(function () { return null; })
      : Promise.resolve(null);
    return check.then(function (ok) {
      if (ok) { sessionId = ok; return ok; }
      return api('/newsession').then(function (id) {
        sessionId = id.trim();
        localStorage.setItem(SESSION_KEY, sessionId);
        return sessionId;
      });
    });
  }

  function normalize(raw) {
    var u = (raw || '').trim();
    if (!u) return null;
    // كلمة أو جملة بحث: مفيش نقطة في أول كلمة ومفيش بروتوكول => بحث في بينج
    var firstWord = u.split(/\s+/)[0];
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(u) && firstWord.indexOf('.') === -1) {
      return 'https://www.bing.com/search?q=' + u.trim().split(/\s+/).map(encodeURIComponent).join('+');
    }
    u = u.indexOf('?') === -1 ? u.replace(/\s+/g, '%20') : u.replace(/\s+/g, '+');
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) u = 'https://' + u;
    try {
      var p = new URL(u);
      if (p.protocol !== 'http:' && p.protocol !== 'https:') return null;
      if (p.hostname.indexOf('.') === -1 && p.hostname !== 'localhost') return null;
      return p.toString();
    } catch (e) { return null; }
  }

  function proxied(target) { return '/' + sessionId + '/' + target; }

  function pushUrl(target) {
    if (pos >= 0 && stack[pos] === target) return;
    stack = stack.slice(0, pos + 1);
    stack.push(target);
    pos = stack.length - 1;
    currentEl.textContent = target;
  }

  function load(target) {
    setState('بيحمّل…', 'busy');
    pushUrl(target);
    frameEl.src = proxied(target);
  }

  function openUrl(raw) {
    clearError();
    var target = normalize(raw);
    if (!target) { showError('العنوان مش مفهوم. اكتب اسم الموقع زي google.com'); return; }
    setState('بيفتح…', 'busy');
    ensureSession().then(function () {
      homeEl.hidden = true;
      viewerEl.hidden = false;
      stack = []; pos = -1;
      load(target);
    }).catch(function (e) {
      setState('فيه مشكلة');
      showError('السيرفر مش راد. جرّب تاني بعد شوية.');
      console.error(e);
    });
  }

  function goHome() {
    viewerEl.hidden = true;
    homeEl.hidden = false;
    frameEl.src = 'about:blank';
    setState('جاهز');
    inputEl.focus();
  }

  function readFrameUrl() {
    try {
      var href = frameEl.contentWindow.location.pathname;
      var m = href.match(/^\/[^\/]+\/(.+)$/);
      if (m) {
        var target = m[1];
        if (/^https?:\/\//i.test(target)) {
          currentEl.textContent = target;
          return target;
        }
      }
    } catch (e) { /* cross origin, ignore */ }
    return null;
  }

  frameEl.addEventListener('load', function () {
    var t = readFrameUrl();
    if (t) { pushUrl(t); setState('تمام', 'ok'); }
    else { setState('تمام', 'ok'); }
  });

  document.getElementById('go-form').addEventListener('submit', function (e) {
    e.preventDefault();
    openUrl(inputEl.value);
  });

  Array.prototype.forEach.call(document.querySelectorAll('#quick button'), function (b) {
    b.addEventListener('click', function () { openUrl(b.getAttribute('data-url')); });
  });

  document.getElementById('btn-home').addEventListener('click', goHome);
  document.getElementById('btn-reload').addEventListener('click', function () {
    if (pos >= 0) load(stack[pos]);
  });
  document.getElementById('btn-back').addEventListener('click', function () {
    if (pos > 0) { pos -= 1; currentEl.textContent = stack[pos]; frameEl.src = proxied(stack[pos]); }
    else { goHome(); }
  });
  document.getElementById('btn-fwd').addEventListener('click', function () {
    if (pos < stack.length - 1) { pos += 1; currentEl.textContent = stack[pos]; frameEl.src = proxied(stack[pos]); }
  });
  document.getElementById('btn-open').addEventListener('click', function () {
    if (pos >= 0) window.open(proxied(stack[pos]), '_blank');
  });

  inputEl.focus();
})();
