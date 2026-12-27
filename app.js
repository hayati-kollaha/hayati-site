(function () {
  var body = document.body;
  var btn = document.querySelector('[data-lang-btn]');

  function applyLang(l) {
    body.setAttribute('data-lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    if (btn) btn.textContent = l === 'ar' ? 'EN' : 'عربي';
    try { localStorage.setItem('hayati_lang', l); } catch (e) {}
  }

  var saved = null;
  try { saved = localStorage.getItem('hayati_lang'); } catch (e) {}
  if (saved === 'en' || saved === 'ar') applyLang(saved);

  if (btn) {
    btn.addEventListener('click', function () {
      applyLang(body.getAttribute('data-lang') === 'ar' ? 'en' : 'ar');
    });
  }

  // Simple display gate for the private page (NOT real security).
  var gate = document.getElementById('gate');
  if (!gate) return;
  var content = document.getElementById('private-content');
  var input = document.getElementById('pw');
  var go = document.getElementById('gatebtn');
  var err = document.getElementById('gateerr');
  var PASS_SHA256 = '33f18607f16cdf07f95da4c8cd432effdf7d2bbfaa8e867e2dbd622fe3b46a1b';

  function sha256(s) {
    if (!(window.crypto && window.crypto.subtle)) return Promise.resolve(null);
    var enc = new TextEncoder().encode(s);
    return window.crypto.subtle.digest('SHA-256', enc).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ('0' + b.toString(16)).slice(-2);
      }).join('');
    });
  }

  function unlock() {
    gate.style.display = 'none';
    if (content) content.style.display = 'block';
  }

  function attempt() {
    var v = (input.value || '').trim();
    err.textContent = '';
    sha256(v).then(function (h) {
      if (h === null) {
        err.textContent = body.getAttribute('data-lang') === 'en'
          ? 'This page needs a secure connection (https).'
          : 'الصفحة تحتاج اتصالًا آمنًا (https).';
        return;
      }
      if (h === PASS_SHA256) {
        try { sessionStorage.setItem('hayati_pvt', '1'); } catch (e) {}
        unlock();
      } else {
        err.textContent = body.getAttribute('data-lang') === 'en'
          ? 'Wrong password.'
          : 'كلمة المرور غير صحيحة.';
      }
    });
  }

  go.addEventListener('click', attempt);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') attempt(); });

  try { if (sessionStorage.getItem('hayati_pvt') === '1') unlock(); } catch (e) {}
})();
