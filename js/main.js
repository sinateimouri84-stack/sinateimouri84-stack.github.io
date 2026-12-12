// Shared interactions used across the portfolio.
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var yearElement = document.getElementById("year");
  if (yearElement) yearElement.textContent = new Date().getFullYear();

  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.addEventListener("click", function (event) {
      if (event.target.matches("a")) {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var progress = document.querySelector(".scroll-progress");
  var backToTop = document.querySelector(".back-to-top");
  function updateScroll() {
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = percent + "%";
    if (backToTop) backToTop.classList.toggle("visible", window.scrollY > 450);
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();
  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  document.querySelectorAll("a[href]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var target = link.getAttribute("href");
      if (!target || target.charAt(0) === "#" || target.slice(-5) !== ".html") return;
      event.preventDefault();
      document.body.classList.add("page-leaving");
      window.setTimeout(function () { window.location.href = target; }, 200);
    });
  });

  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("visible"); });
  }

  var profilePhoto = document.getElementById("profile-photo");
  var photoPlaceholder = document.getElementById("photo-placeholder");
  if (profilePhoto && photoPlaceholder) {
    function handleProfileError() {
      if (profilePhoto.dataset.localFallback) {
        profilePhoto.src = profilePhoto.dataset.localFallback;
        profilePhoto.dataset.localFallback = "";
      } else {
        profilePhoto.hidden = true;
        photoPlaceholder.hidden = false;
      }
    }
    profilePhoto.addEventListener("error", handleProfileError);
    if (profilePhoto.complete && profilePhoto.naturalWidth === 0) handleProfileError();
  }

  document.querySelectorAll(".project-image img").forEach(function (image) {
    image.addEventListener("error", function () {
      if (image.dataset.localFallback) {
        image.src = image.dataset.localFallback;
        image.dataset.localFallback = "";
      } else if (image.dataset.videoFallback) {
        image.src = image.dataset.videoFallback;
        image.dataset.videoFallback = "";
      } else {
        image.hidden = true;
        var fallback = image.parentElement.querySelector(".image-fallback");
        if (fallback) fallback.hidden = false;
      }
    });
    if (image.complete && image.naturalWidth === 0) {
      image.dispatchEvent(new Event("error"));
    }
  });

  var typingElement = document.querySelector(".typing-text");
  if (typingElement) {
    var greeting = "Hi, I'm Sina!";
    if (reducedMotion) {
      typingElement.textContent = greeting;
    } else {
      typingElement.textContent = "";
      var index = 0;
      function typeNext() {
        typingElement.textContent += greeting.charAt(index);
        index += 1;
        if (index < greeting.length) window.setTimeout(typeNext, 85);
      }
      window.setTimeout(typeNext, 260);
    }
  }

  var tabs = document.querySelectorAll(".about-tab");
  var panels = document.querySelectorAll(".tab-panel");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var panelId = tab.getAttribute("aria-controls");
      tabs.forEach(function (item) {
        item.classList.remove("active");
        item.setAttribute("aria-selected", "false");
      });
      panels.forEach(function (panel) { panel.classList.remove("active"); });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      var panel = document.getElementById(panelId);
      if (panel) panel.classList.add("active");
    });
  });

  document.querySelectorAll(".role-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      var role = button.closest(".my-role");
      var extra = role && role.querySelector(".role-extra");
      if (!extra) return;
      var isOpen = extra.classList.toggle("open");
      extra.setAttribute("aria-hidden", String(!isOpen));
      button.textContent = isOpen ? "Show less" : "Read more";
      button.setAttribute("aria-expanded", String(isOpen));
    });
  });

  var canvas = document.getElementById("matrix-canvas");
  var toggle = document.querySelector(".matrix-toggle");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var animationFrame = null;
  var columns = [];
  var fontSize = 17;
  var enabled = !reducedMotion;

  function sizeCanvas() {
    if (!canvas || !ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Array(Math.ceil(canvas.width / fontSize)).fill(1);
  }

  function drawMatrix() {
    if (!canvas || !ctx || !enabled) return;
    ctx.fillStyle = "rgba(7, 11, 9, 0.1)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(57, 255, 136, 0.82)";
    ctx.font = fontSize + "px monospace";
    for (var i = 0; i < columns.length; i++) {
      var char = "01{}/<>#".charAt(Math.floor(Math.random() * 8));
      var x = i * fontSize;
      var y = columns[i] * fontSize;
      ctx.shadowColor = "#39ff88";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#caffdc";
      ctx.fillText(char, x, y);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(57, 255, 136, 0.82)";
      ctx.fillText("01{}/<>#".charAt(Math.floor(Math.random() * 8)), x, y - fontSize);
      if (columns[i] * fontSize > canvas.height && Math.random() > 0.975) columns[i] = 0;
      columns[i]++;
    }
    animationFrame = window.requestAnimationFrame(drawMatrix);
  }

  if (canvas && ctx) {
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
    if (enabled) drawMatrix();
  }
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.textContent = enabled ? "01" : "OFF";
    toggle.setAttribute("aria-label", enabled ? "Turn off background animation" : "Turn on background animation");
    toggle.addEventListener("click", function () {
      enabled = !enabled;
      toggle.setAttribute("aria-pressed", String(enabled));
      toggle.textContent = enabled ? "01" : "OFF";
      toggle.setAttribute("aria-label", enabled ? "Turn off background animation" : "Turn on background animation");
      if (enabled) drawMatrix();
      else {
        if (animationFrame) window.cancelAnimationFrame(animationFrame);
        if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    });
  }
})();
