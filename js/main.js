/* Apple-style 원페이지 템플릿 스크립트 (외부 라이브러리 없음)
   - 스크롤 연동 효과는 requestAnimationFrame 으로 한 프레임에 한 번만 계산
   - 등장 효과는 IntersectionObserver
   - prefers-reduced-motion 이면 스크롤 연동 효과를 끄고 정적으로 보여줌 */
(function () {
  'use strict';

  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileMQ = window.matchMedia('(max-width: 734px)');
  var reduce = reduceMQ.matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* 1) 헤드라인 줄 마스크 등장 */
  requestAnimationFrame(function () {
    setTimeout(function () { document.documentElement.classList.add('is-ready'); document.body.classList.add('is-ready'); }, 80);
  });

  /* 2) 등장 효과 (IntersectionObserver), 같은 묶음 안에서는 차례로 */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  reveals.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
    var i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i * 0.09, 0.45) + 's');
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 3) 선언 문구: 단어 단위로 나누기 */
  var wordEls = [];
  document.querySelectorAll('[data-words]').forEach(function (p) {
    var words = p.textContent.trim().split(/\s+/);
    p.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      p.appendChild(s);
      if (i < words.length - 1) p.appendChild(document.createTextNode(' '));
      wordEls.push(s);
    });
  });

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

  /* 5) 스크롤 연동 값 계산 */
  var hero = document.querySelector('.hero[data-pin]');
  var scenes = document.querySelector('[data-scenes]');
  var zooms = Array.prototype.slice.call(document.querySelectorAll('[data-zoom]'));
  var progress = document.querySelector('.progress');
  var nav = document.getElementById('nav');
  var callbar = document.getElementById('callbar');

  function pinProgress(el) {
    var r = el.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var doc = document.documentElement;
    var max = doc.scrollHeight - vh;
    if (progress) progress.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    if (callbar) callbar.classList.toggle('is-visible', window.scrollY > vh * 0.6);
    if (reduce) return;

    if (hero) hero.style.setProperty('--hp', pinProgress(hero).toFixed(4));

    if (scenes) {
      var sp = pinProgress(scenes);
      scenes.style.setProperty('--sp', sp.toFixed(4));
      var steps = scenes.querySelectorAll('.scenes__steps li');
      var pics = scenes.querySelectorAll('.scene');
      var n = Math.max(steps.length, 1);
      var idx = Math.min(n - 1, Math.floor(sp * n * 0.999));
      steps.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
      pics.forEach(function (s, i) { s.classList.toggle('is-active', i === Math.min(idx, pics.length - 1)); });
    }

    if (hgal && hgalTrack && hgalDist > 0) {
      hgalTrack.style.transform = 'translate3d(' + (-pinProgress(hgal) * hgalDist).toFixed(1) + 'px,0,0)';
    }

    zooms.forEach(function (z) {
      var r = z.getBoundingClientRect();
      var t = clamp((vh - r.top) / (vh + r.height), 0, 1); // 0: 아래에서 들어옴, 1: 위로 나감
      z.style.setProperty('--zs', (1.18 - t * 0.18).toFixed(4));
    });

    wordEls.forEach(function (w) {
      var r = w.getBoundingClientRect();
      w.classList.toggle('on', r.top < vh * 0.78);
    });
  }

  var ticking = false;
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', function () { sizeHgal(); request(); });
  window.addEventListener('load', function () { sizeHgal(); request(); });
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', function () { reduce = reduceMQ.matches; sizeHgal(); request(); });

  /* 6) 전후 비교 슬라이더 */
  document.querySelectorAll('[data-ba]').forEach(function (box) {
    var range = box.querySelector('.ba__range');
    if (!range) return;
    var set = function (v) { box.style.setProperty('--pos', clamp(v, 0, 100) + '%'); };
    range.addEventListener('input', function () { set(parseFloat(range.value)); });
    set(parseFloat(range.value));
  });

  /* 7) 숫자 카운트업: 확인된 실제 수치가 있을 때만 쓰는 섹션 */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  counters.forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target)) { el.textContent = el.getAttribute('data-count'); return; }
    if (reduce || !('IntersectionObserver' in window)) { el.textContent = target.toLocaleString('ko-KR'); return; }
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        o.disconnect();
        var start = performance.now(), dur = 1400;
        (function tick(now) {
          var t = clamp((now - start) / dur, 0, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased).toLocaleString('ko-KR');
          if (t < 1) requestAnimationFrame(tick);
        })(start);
      });
    }, { threshold: 0.4 });
    o.observe(el);
  });

  sizeHgal();
  update();
})();
