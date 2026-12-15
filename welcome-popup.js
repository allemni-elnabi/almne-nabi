/* Welcome popup for علمني النبي landing page.
   Shows once per browser session, 12s after load or at 30% scroll, whichever comes first.
   Never opens while the registration form is on screen. */
(function () {
  var KEY = 'mn_welcome_seen_v1';
  var WA = 'https://wa.me/201129402291?text=' + encodeURIComponent('السلام عليكم، أرغب في حجز الحصة التجريبية المجانية.');
  var shown = false, due = false, overlay = null, lastFocus = null;

  function seen() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }

  function formOnScreen() {
    var el = document.getElementById('register');
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.15;
  }

  var CSS = ''
    + '.mnw-overlay{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;'
    + 'padding:20px;background:rgba(6,46,30,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);'
    + 'direction:rtl;font-family:Cairo,Tajawal,system-ui,sans-serif;opacity:0;transition:opacity .26s ease-out}'
    + '.mnw-overlay.mnw-in{opacity:1}'
    + '.mnw-card{position:relative;width:100%;max-width:430px;background:#fdf5ee;border:1px solid rgba(9,76,48,.10);'
    + 'border-radius:28px;padding:30px 26px 22px;text-align:center;box-shadow:0 30px 60px -20px rgba(9,76,48,.55);'
    + 'transform:translateY(14px);transition:transform .26s ease-out;box-sizing:border-box;overflow-y:auto;max-height:78vh}'
    + '.mnw-in .mnw-card{transform:translateY(0)}'
    + '.mnw-close{position:absolute;top:12px;left:12px;width:34px;height:34px;border:0;border-radius:999px;'
    + 'background:rgba(9,76,48,.08);color:#094c30;font-size:20px;line-height:1;cursor:pointer;display:flex;'
    + 'align-items:center;justify-content:center;padding:0}'
    + '.mnw-close:hover{background:rgba(9,76,48,.16)}'
    + '.mnw-eyebrow{display:inline-block;margin:0 0 14px;padding:6px 14px;border-radius:999px;'
    + 'background:rgba(192,154,62,.18);color:#96712a;font-size:11px;font-weight:700;letter-spacing:.12em}'
    + '.mnw-title{margin:0;font-family:Tajawal,Cairo,system-ui,sans-serif;font-size:26px;line-height:1.4;'
    + 'font-weight:800;letter-spacing:-.02em;color:#062e1e}'
    + '.mnw-text{margin:12px 0 0;font-size:15px;line-height:1.9;color:rgba(6,46,30,.66);font-weight:600}'
    + '.mnw-cta{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;margin-top:22px;'
    + 'padding:15px 18px;border-radius:999px;background:#094c30;color:#fdf5ee;font-size:15px;font-weight:700;'
    + 'text-decoration:none;box-shadow:0 14px 30px -14px rgba(9,76,48,.75);box-sizing:border-box}'
    + '.mnw-cta:hover{background:#0b5b3a}'
    + '.mnw-skip{margin-top:12px;border:0;background:transparent;color:rgba(6,46,30,.45);font-size:13px;'
    + 'font-weight:700;cursor:pointer;text-decoration:underline;text-underline-offset:4px;padding:6px}'
    + '.mnw-skip:hover{color:rgba(6,46,30,.7)}'
    + '@media (max-width:480px){.mnw-overlay{padding:14px}.mnw-card{padding:26px 20px 18px;border-radius:24px;max-height:76vh}'
    + '.mnw-title{font-size:22px}.mnw-text{font-size:14px}}'
    + '@media (prefers-reduced-motion:reduce){.mnw-overlay,.mnw-card{transition:none}.mnw-card{transform:none}}';

  function style() {
    if (document.getElementById('mnw-style')) return;
    var st = document.createElement('style');
    st.id = 'mnw-style';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'mnw-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'mnw-title');
    overlay.innerHTML = ''
      + '<div class="mnw-card">'
      + '  <button type="button" class="mnw-close" aria-label="إغلاق">&times;</button>'
      + '  <p class="mnw-eyebrow">الحصة الأولى مجانية</p>'
      + '  <h2 class="mnw-title" id="mnw-title">ابدأ بحصة تجريبية مجانية</h2>'
      + '  <p class="mnw-text">حصة خاصة مع محفظ مؤهل، تناسب مستواك ومواعيدك.</p>'
      + '  <a class="mnw-cta" href="' + WA + '" target="_blank" rel="noopener noreferrer">'
      + '    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
      + '      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.64-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.19-.24-.58-.49-.5-.67-.5-.17 0-.37-.02-.57-.02s-.52.07-.79.37c-.27.3-1.04 1.01-1.04 2.46 0 1.45 1.06 2.85 1.21 3.05.15.2 2.08 3.32 5.06 4.53 2.98 1.2 2.98.8 3.52.75.54-.05 1.75-.71 2-1.4.25-.69.25-1.28.17-1.4-.07-.13-.27-.2-.57-.35z"/>'
      + '      <path d="M12.04 2C6.6 2 2.18 6.42 2.18 11.86c0 1.74.46 3.44 1.32 4.94L2 22l5.35-1.4a9.8 9.8 0 0 0 4.69 1.19h.01c5.43 0 9.85-4.42 9.85-9.86C21.9 6.42 17.47 2 12.04 2zm0 17.94h-.01a8.2 8.2 0 0 1-4.17-1.14l-.3-.18-3.1.81.83-3.02-.2-.31a8.15 8.15 0 0 1-1.25-4.24c0-4.52 3.68-8.19 8.2-8.19 2.19 0 4.25.86 5.8 2.4a8.13 8.13 0 0 1 2.4 5.79c0 4.52-3.68 8.19-8.2 8.19z"/>'
      + '    </svg>'
      + '    <span>احجز الحصة المجانية على واتساب</span>'
      + '  </a>'
      + '  <div><button type="button" class="mnw-skip">مش دلوقتي</button></div>'
      + '</div>';
    document.body.appendChild(overlay);

    overlay.querySelector('.mnw-close').addEventListener('click', close);
    overlay.querySelector('.mnw-skip').addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay && overlay.parentNode) close();
    });
  }

  function open() {
    if (shown || seen()) return;
    shown = true;
    markSeen();
    style();
    build();
    lastFocus = document.activeElement;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { overlay.classList.add('mnw-in'); });
    var cta = overlay.querySelector('.mnw-cta');
    if (cta) { try { cta.focus({ preventScroll: true }); } catch (e) { cta.focus(); } }
  }

  function close() {
    if (!overlay) return;
    var node = overlay;
    overlay = null;
    node.classList.remove('mnw-in');
    document.documentElement.style.overflow = '';
    var done = function () { if (node.parentNode) node.parentNode.removeChild(node); };
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) done();
    else setTimeout(done, 260);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  function maybeOpen() {
    if (shown || !due || overlay) return;
    if (formOnScreen()) return;
    open();
  }

  function trigger() {
    if (due) return;
    due = true;
    maybeOpen();
  }

  function onScroll() {
    if (!due) {
      var el = document.documentElement;
      var max = el.scrollHeight - el.clientHeight;
      if (max > 0 && el.scrollTop / max >= 0.30) trigger();
    }
    maybeOpen();
  }

  function start() {
    if (seen()) return;
    setTimeout(trigger, 12000);
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
