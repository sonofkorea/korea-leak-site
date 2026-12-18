/* 한국누수설비 v4 스크립트 (외부 라이브러리 없음)
   - 스크롤 연동 값은 requestAnimationFrame 으로 한 프레임에 한 번만 계산
   - 등장 효과는 IntersectionObserver
   - 서명 동작: 히어로 일러스트 탐지 스캔 → 누수 지점 링 고정 (누르면 다시 스캔)
   - prefers-reduced-motion 이면 스캔·스크롤 연동을 끄고 정적으로 보여 줌 */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileMQ = window.matchMedia('(max-width: 734px)');
  var reduce = reduceMQ.matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* 1) 헤드라인 줄 마스크 등장 */
  requestAnimationFrame(function () {
    setTimeout(function () { document.body.classList.add('is-ready'); }, 60);
  });

  /* 2) 등장 효과: 같은 묶음 안에서는 차례로 */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  reveals.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
    var i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i * 0.08, 0.4) + 's');
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 3) 서명 동작: 탐지 스캔 */
  var scan = document.querySelector('[data-scan]');
  var lock = scan && scan.querySelector('.lock');
  var scanTimer = 0;
  function runScan(delay) {
    if (!scan || !lock) return;
    if (reduce) { lock.classList.add('is-on'); return; }
    clearTimeout(scanTimer);
    scan.classList.remove('is-scanning');
    lock.classList.remove('is-on');
    void scan.offsetWidth; // 애니메이션 다시 시작
    scanTimer = setTimeout(function () {
      scan.classList.add('is-scanning');
      // 스캔 띠가 누수 지점(가로 위치)을 지나는 순간 링을 잠근다
      var lx = parseFloat(getComputedStyle(scan).getPropertyValue('--lx')) / 100 || 0.4;
      var passAt = ((lx + 0.5) / 2) * 2400;
      scanTimer = setTimeout(function () { lock.classList.add('is-on'); }, passAt + 80);
    }, delay || 0);
  }
  if (scan) {
    var base = scan.querySelector('.scan__base');
    var start = function () { runScan(450); };
    if (base && !base.complete) base.addEventListener('load', start, { once: true }); else start();
    scan.addEventListener('click', function () { runScan(0); });
  }

  /* 4) 가로 갤러리: 트랙이 화면보다 긴 만큼 섹션 높이를 늘린다 */
  var hgal = document.querySelector('[data-hgal]');
  var hgalTrack = hgal && hgal.querySelector('.hgal__track');
  var hgalDist = 0;
  function sizeHgal() {
    if (!hgal || !hgalTrack) return;
    if (mobileMQ.matches || reduce) { hgal.style.height = ''; hgalTrack.style.transform = ''; hgalDist = 0; return; }
    hgalDist = Math.max(0, hgalTrack.scrollWidth - window.innerWidth);
    hgal.style.height = (window.innerHeight + hgalDist) + 'px';
  }

  /* 5) 스크롤 연동 */
  var hero = document.querySelector('.hero');
  var heroCta = document.querySelector('.hero__cta');
  var progress = document.querySelector('.progress');
  var nav = document.getElementById('nav');
  var callbar = document.getElementById('callbar');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
  var navTargets = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });

  function pinProgress(el) {
    var r = el.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  }

  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var y = window.scrollY;
    var max = root.scrollHeight - vh;
    if (progress) progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (nav) nav.classList.toggle('is-scrolled', y > 40);
    if (callbar && heroCta) {
      var cr = heroCta.getBoundingClientRect(); // 히어로 전화 버튼이 화면 밖이면(위로 지나갔거나 작은 화면에서 아래에 있으면) 하단 막대 표시
      callbar.classList.toggle('is-visible', cr.bottom < 0 || cr.top > vh);
    }

    var cur = -1;
    navTargets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top < vh * 0.4) cur = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('is-current', i === cur); });

    if (reduce) return;
    if (hero) {
      var hr = hero.getBoundingClientRect();
      hero.style.setProperty('--hp', clamp(-hr.top / Math.max(hr.height, 1), 0, 1).toFixed(4));
    }
    if (hgal && hgalTrack && hgalDist > 0) {
      hgalTrack.style.transform = 'translate3d(' + (-pinProgress(hgal) * hgalDist).toFixed(1) + 'px,0,0)';
    }
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', function () { sizeHgal(); request(); });
  window.addEventListener('load', function () { sizeHgal(); request(); });
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', function () { reduce = reduceMQ.matches; sizeHgal(); request(); });

  sizeHgal();
  update();
})();
