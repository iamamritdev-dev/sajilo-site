/* ==========================================================================
   Sajilo Site — main script
   No frameworks, no dependencies. Progressive enhancement only.
   ========================================================================== */
(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* --- Helpers ----------------------------------------------------------- */

  function isPlaceholder(value) {
    return typeof value !== "string" || value.trim() === "" || /\[[^\]]+\]/.test(value);
  }

  function digits(value) {
    return String(value || "").replace(/[^\d]/g, "");
  }

  function waLink(text) {
    var number = digits(cfg.whatsappNumber);
    if (!number) return "";
    var url = "https://wa.me/" + number;
    if (text) url += "?text=" + encodeURIComponent(text);
    return url;
  }

  /* --- 1. Apply business details ---------------------------------------- */

  function applyDetails() {
    var map = {
      businessName: cfg.businessName,
      ownerName: cfg.ownerName,
      town: cfg.town,
      whatsappDisplay: cfg.whatsappDisplay,
      email: cfg.email
    };

    $$("[data-cfg]").forEach(function (el) {
      var key = el.getAttribute("data-cfg");
      var value = map[key];
      if (typeof value === "string" && value !== "") {
        el.textContent = value;
      }
      if (key === "email" && isPlaceholder(value)) {
        el.classList.add("is-placeholder");
      }
    });

    // WhatsApp links (optionally with a page-specific message)
    $$("[data-wa]").forEach(function (el) {
      var custom = el.getAttribute("data-wa-message");
      var link = waLink(custom || cfg.whatsappMessage);
      if (link) el.setAttribute("href", link);
      el.setAttribute("rel", "noopener noreferrer");
      el.setAttribute("target", "_blank");
    });

    // Phone
    $$("[data-tel]").forEach(function (el) {
      var number = digits(cfg.whatsappNumber);
      if (number) el.setAttribute("href", "tel:+" + number);
    });

    // Email
    $$("[data-mail]").forEach(function (el) {
      if (isPlaceholder(cfg.email)) {
        el.removeAttribute("href");
        el.classList.add("is-placeholder");
        el.setAttribute("aria-disabled", "true");
      } else {
        el.setAttribute("href", "mailto:" + cfg.email);
      }
    });

    // Year
    $$("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* --- 2. Prices --------------------------------------------------------- */

  function applyPrices() {
    var prices = cfg.prices || {};
    $$("[data-price]").forEach(function (el) {
      var key = el.getAttribute("data-price");
      if (prices[key]) el.textContent = prices[key];
    });
  }

  /* --- 3. Header + mobile navigation ------------------------------------- */

  function setupHeader() {
    var header = $("#site-header");
    var toggle = $("#nav-toggle");
    var nav = $("#primary-nav");
    if (!header) return;

    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 6);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!toggle || !nav) return;
    var mq = window.matchMedia("(min-width: 900px)");

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("nav-open", open && !mq.matches);
      if (open) {
        var first = $(".nav__link", nav);
        if (first) first.focus({ preventScroll: true });
      }
    }

    function close() {
      if (toggle.getAttribute("aria-expanded") === "true") setOpen(false);
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (toggle.getAttribute("aria-expanded") === "true") {
          close();
          toggle.focus();
        }
      }
    });

    document.addEventListener("click", function (e) {
      if (!header.contains(e.target)) close();
    });

    $$(".nav__link, .nav__cta", nav).forEach(function (link) {
      link.addEventListener("click", close);
    });

    // Reset state when switching to desktop
    var onChange = function () {
      if (mq.matches) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
        document.body.classList.remove("nav-open");
      }
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  /* --- 4. Scroll reveal -------------------------------------------------- */

  function setupReveal() {
    var items = $$(".reveal");
    if (!items.length) return;

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    items.forEach(function (el) { observer.observe(el); });
  }

  /* --- 5. Contact form -> WhatsApp --------------------------------------- */

  function setupForm() {
    var form = $("#enquiry-form");
    if (!form) return;

    var status = $("#form-status");

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var nameField = form.elements.namedItem("name");
      var professionField = form.elements.namedItem("profession");
      var messageField = form.elements.namedItem("message");

      var name = (nameField && nameField.value ? nameField.value : "").trim();
      var profession =
        (professionField && professionField.value) || "Not specified";
      var message = (messageField && messageField.value ? messageField.value : "").trim();

      var text =
        "Hello " + (cfg.ownerName || "there") + ",\n\n" +
        "Name: " + name + "\n" +
        "I am a: " + profession + "\n\n" +
        message + "\n\n" +
        "(Sent from your website enquiry form)";

      var link = waLink(text);
      if (!link) {
        if (status) {
          status.dataset.state = "error";
          status.textContent = "WhatsApp number is not configured yet.";
        }
        return;
      }

      // Note: with "noopener" the return value is null even on success, so we
      // always show a direct link as a fallback instead of guessing.
      window.open(link, "_blank", "noopener,noreferrer");

      if (status) {
        status.dataset.state = "ok";
        status.textContent = "Your message is ready. If WhatsApp did not open, ";

        var fallback = document.createElement("a");
        fallback.href = link;
        fallback.target = "_blank";
        fallback.rel = "noopener noreferrer";
        fallback.textContent = "open it here";
        status.appendChild(fallback);

        status.appendChild(
          document.createTextNode(" and press send.")
        );
      }
    });
  }

  /* --- 6. Dev check: unreplaced [PLACEHOLDERS] --------------------------- */

  function checkPlaceholders() {
    try {
      var text = document.body ? document.body.innerText : "";
      var matches = text.match(/\[[A-Z][A-Z0-9 ,.&/'-]{2,}\]/g);
      if (!matches) return;
      var unique = matches.filter(function (item, index) {
        return matches.indexOf(item) === index;
      });
      if (unique.length) {
        console.warn(
          "[Sajilo Site] Unreplaced placeholders found. Edit them before publishing:",
          unique
        );
      }
    } catch (err) {
      /* non-critical */
    }
  }

  /* --- Init -------------------------------------------------------------- */

  function init() {
    applyDetails();
    applyPrices();
    setupHeader();
    setupReveal();
    setupForm();
    checkPlaceholders();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
