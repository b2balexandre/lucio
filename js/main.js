(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  var header = document.querySelector(".header");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
  var sections = links
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function syncCurrent() {
    var line = window.innerHeight * 0.32;
    var current = null;
    sections.forEach(function (section) {
      var rect = section.getBoundingClientRect();
      if (rect.top <= line && rect.bottom > line) current = section.id;
    });
    links.forEach(function (link) {
      link.classList.toggle("is-current", Boolean(current) && link.getAttribute("href") === "#" + current);
    });
  }

  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    syncCurrent();
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");

  function setMenu(open) {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  }

  toggle.addEventListener("click", function () {
    setMenu(!document.body.classList.contains("nav-open"));
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setMenu(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setMenu(false);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 900) setMenu(false);
  });

  if ("IntersectionObserver" in window) {
    var revealItems = document.querySelectorAll(".reveal");
    if (reduce) {
      revealItems.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0, rootMargin: "0px 0px 12% 0px" }
      );
      revealItems.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  var filters = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll(".project-card");
  var empty = document.querySelector("#projetos-vazio");

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter");
      filters.forEach(function (item) {
        var on = item === button;
        item.classList.toggle("is-active", on);
        item.setAttribute("aria-pressed", String(on));
      });
      cards.forEach(function (card) {
        var show = filter === "todos" || card.getAttribute("data-category") === filter;
        card.hidden = !show;
      });
      var any = Array.prototype.some.call(cards, function (card) {
        return !card.hidden;
      });
      empty.hidden = any;
    });
  });

  var form = document.querySelector("#form-contato");
  var success = document.querySelector("#form-sucesso");

  function fieldOf(input) {
    return input.closest(".field");
  }

  function setError(input, message) {
    var field = fieldOf(input);
    var error = field.querySelector(".error");
    field.classList.toggle("is-invalid", Boolean(message));
    error.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (message) input.setAttribute("aria-describedby", error.id);
  }

  function clearErrors() {
    form.querySelectorAll("input, textarea, select").forEach(function (input) {
      setError(input, "");
    });
  }

  form.querySelectorAll("input, textarea, select").forEach(function (input) {
    input.addEventListener("input", function () {
      setError(input, "");
    });
  });

  function validate() {
    var nome = form.querySelector("#nome");
    var email = form.querySelector("#email");
    var telefone = form.querySelector("#telefone");
    var tipo = form.querySelector("#tipo");
    var mensagem = form.querySelector("#mensagem");
    var ok = true;
    var digits = telefone.value.replace(/\D/g, "");

    setError(nome, nome.value.trim().length >= 2 ? "" : "Diga como podemos te chamar.");
    setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Informe um e-mail válido.");
    setError(telefone, digits.length >= 10 ? "" : "Informe um telefone com DDD.");
    setError(tipo, tipo.value ? "" : "Escolha um tipo de atendimento.");
    setError(mensagem, mensagem.value.trim().length >= 12 ? "" : "Conte a cidade, o prazo ou a dúvida da obra.");

    [nome, email, telefone, tipo, mensagem].forEach(function (input) {
      if (fieldOf(input).classList.contains("is-invalid")) ok = false;
    });

    if (!ok) {
      var first = form.querySelector(".is-invalid input, .is-invalid textarea, .is-invalid select");
      if (first) first.focus();
    }
    return ok;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validate()) return;
    var nome = form.querySelector("#nome").value.trim();
    var telefone = form.querySelector("#telefone").value.trim();
    var email = form.querySelector("#email").value.trim();
    var tipo = form.querySelector("#tipo").value;
    var mensagem = form.querySelector("#mensagem").value.trim();
    var text = "Olá, sou " + nome + ".\nTelefone: " + telefone + "\nE-mail: " + email + "\nInteresse: " + tipo + "\n\n" + mensagem;
    window.open("https://wa.me/556193227737?text=" + encodeURIComponent(text), "_blank", "noopener");
    form.hidden = true;
    success.hidden = false;
    success.querySelector("h3").focus();
  });

  document.querySelector("#form-reset").addEventListener("click", function () {
    form.reset();
    clearErrors();
    success.hidden = true;
    form.hidden = false;
    form.querySelector("#nome").focus();
  });

  var videoGrid = document.querySelector(".videos__grid");
  var videoNav = document.querySelector(".videos__nav");

  if (videoGrid && videoNav) {
    var videoPrev = videoNav.querySelector("[data-videos='prev']");
    var videoNext = videoNav.querySelector("[data-videos='next']");

    function videoStep() {
      var card = videoGrid.querySelector(".video-card");
      if (!card) return 240;
      return card.getBoundingClientRect().width + 14;
    }

    var videoHint = document.querySelector(".videos__hint");

    function syncVideos() {
      var overflow = videoGrid.scrollWidth > videoGrid.clientWidth + 8;
      var max = videoGrid.scrollWidth - videoGrid.clientWidth;
      var atEnd = videoGrid.scrollLeft >= max - 2;
      videoNav.hidden = !overflow;
      if (videoHint) videoHint.hidden = !overflow || atEnd;
      videoPrev.disabled = videoGrid.scrollLeft <= 2;
      videoNext.disabled = atEnd;
    }

    videoGrid.querySelectorAll("video").forEach(function (video) {
      video.addEventListener("play", function () {
        videoGrid.querySelectorAll("video").forEach(function (other) {
          if (other !== video && !other.paused) other.pause();
        });
      });
    });

    var swipe = null;
    var blockVideoClick = false;

    videoGrid.addEventListener("touchstart", function (event) {
      if (event.touches.length !== 1 || !event.target.closest("video")) return;
      swipe = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
        left: videoGrid.scrollLeft,
        drag: false
      };
    }, { passive: true });

    videoGrid.addEventListener("touchmove", function (event) {
      if (!swipe || event.touches.length !== 1) return;
      var dx = event.touches[0].clientX - swipe.x;
      var dy = event.touches[0].clientY - swipe.y;
      if (!swipe.drag) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dx) <= Math.abs(dy)) {
          swipe = null;
          return;
        }
        swipe.drag = true;
      }
      videoGrid.scrollLeft = swipe.left - dx;
      event.preventDefault();
    }, { passive: false });

    videoGrid.addEventListener("touchend", function () {
      blockVideoClick = Boolean(swipe && swipe.drag);
      swipe = null;
    }, { passive: true });

    videoGrid.addEventListener("click", function (event) {
      if (!blockVideoClick) return;
      blockVideoClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    videoPrev.addEventListener("click", function () {
      videoGrid.scrollBy({ left: -videoStep(), behavior: reduce ? "auto" : "smooth" });
    });
    videoNext.addEventListener("click", function () {
      videoGrid.scrollBy({ left: videoStep(), behavior: reduce ? "auto" : "smooth" });
    });
    videoGrid.addEventListener("scroll", syncVideos, { passive: true });
    window.addEventListener("resize", syncVideos);
    syncVideos();
  }

  var reel = document.querySelector(".reel");
  if (reel) {
    var reelSlides = Array.prototype.slice.call(reel.querySelectorAll(".reel__slides img"));
    var reelSide = Array.prototype.slice.call(reel.querySelectorAll(".reel__side img"));
    var reelKicker = reel.querySelector(".reel__caption span:first-child");
    var reelLabel = reel.querySelector(".reel__caption span:last-child");
    var reelIndex = 0;

    function paintReel(next) {
      reelIndex = (next + reelSlides.length) % reelSlides.length;
      reelSlides.forEach(function (img, index) {
        img.classList.toggle("is-on", index === reelIndex);
      });
      var current = reelSlides[reelIndex];
      if (reelKicker) reelKicker.textContent = current.getAttribute("data-kicker");
      if (reelLabel) reelLabel.textContent = current.getAttribute("data-label");
      reelSide.forEach(function (img, offset) {
        var source = reelSlides[(reelIndex + 1 + offset) % reelSlides.length];
        img.style.opacity = "0";
        window.setTimeout(function () {
          img.src = source.src;
          img.style.opacity = "1";
        }, 180);
      });
    }

    if (!reduce && reelSlides.length > 1) {
      window.setInterval(function () {
        paintReel(reelIndex + 1);
      }, 4600);
    }
  }

  document.querySelectorAll("[data-project]").forEach(function (button) {
    button.addEventListener("click", function () {
      var nomeProjeto = button.getAttribute("data-project");
      var tipo = button.getAttribute("data-tipo");
      var select = form.querySelector("#tipo");
      var message = form.querySelector("#mensagem");

      form.hidden = false;
      success.hidden = true;
      if (Array.prototype.some.call(select.options, function (option) { return option.value === tipo; })) {
        select.value = tipo;
        setError(select, "");
      }
      message.value = "Olá, quero conversar sobre um projeto parecido com: " + nomeProjeto + ".";
      setError(message, "");
      document.querySelector("#contato").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      window.setTimeout(function () {
        form.querySelector("#nome").focus({ preventScroll: true });
      }, reduce ? 0 : 450);
    });
  });
})();
