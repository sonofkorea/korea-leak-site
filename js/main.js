(function () {
  var root = document.documentElement;
  var nav = document.querySelector(".nav");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setNavH() {
    if (!nav) return;
    root.style.setProperty("--nav-h", nav.offsetHeight + "px");
  }

  setNavH();
  window.addEventListener("resize", setNavH, { passive: true });

  var reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  }

  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__links a[href^='#']"));

  function setCurrent(id) {
    links.forEach(function (a) {
      if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    if (window.innerWidth > 980) return;
    var scroller = document.querySelector(".nav__links");
    var active = scroller && scroller.querySelector("[aria-current='true']");
    if (!active) return;
    var scrollerRect = scroller.getBoundingClientRect();
    var rect = active.getBoundingClientRect();
    if (rect.left < scrollerRect.left + 8 || rect.right > scrollerRect.right - 8) {
      scroller.scrollTo({
        left: active.offsetLeft - scroller.clientWidth / 2 + active.clientWidth / 2,
        behavior: "auto"
      });
    }
  }

  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return b.intersectionRatio - a.intersectionRatio;
          })[0];
        if (visible) setCurrent(visible.target.id);
      },
      { threshold: [0.2, 0.35, 0.55], rootMargin: "-18% 0px -46% 0px" }
    );
    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  var parallaxNodes = document.querySelectorAll("[data-parallax]");
  var allowParallax =
    !reduce && window.matchMedia("(min-width: 960px) and (pointer: fine)").matches;
  var ticking = false;

  function onScroll() {
    if (!allowParallax) return;
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      parallaxNodes.forEach(function (node) {
        var speed = parseFloat(node.getAttribute("data-parallax")) || 0;
        var parent = node.closest("section") || node.parentElement;
        var delta = window.scrollY - parent.offsetTop + window.innerHeight * 0.35;
        var y = Math.round(delta * speed);
        if (y > 28) y = 28;
        if (y < -28) y = -28;
        node.style.transform = "translate3d(0," + y + "px,0)";
      });
      ticking = false;
    });
  }

  if (allowParallax) {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  document.querySelectorAll("[data-reel]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var reel = document.getElementById(btn.getAttribute("data-reel"));
      if (!reel) return;
      var card = reel.querySelector(".frame");
      var width = card ? card.getBoundingClientRect().width + 12 : 240;
      reel.scrollBy({
        left: width * Number(btn.getAttribute("data-dir")),
        behavior: reduce ? "auto" : "smooth"
      });
    });
  });

  document.querySelectorAll("a[href^='#']").forEach(function (link) {
    link.addEventListener("click", function () {
      var id = link.getAttribute("href").slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      window.setTimeout(function () {
        target.focus({ preventScroll: true });
      }, reduce ? 0 : 450);
    });
  });
})();
