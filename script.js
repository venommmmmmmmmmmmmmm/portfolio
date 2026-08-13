/**
 * Anurag Paul — Portfolio
 * Handles: theme toggle (persisted), mobile navigation, and
 * accessible client-side contact form validation/demo submission.
 * No frameworks. Progressive enhancement only — nothing here is
 * required for core content or navigation to work.
 */

(function () {
  "use strict";

  /* ---------- Theme toggle ---------- */
  var THEME_KEY = "portfolio-theme";
  var root = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");

  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (err) {
      return null;
    }
  }

  function setStoredTheme(value) {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch (err) {
      /* localStorage unavailable — theme will not persist, that's fine */
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      var isDark = theme === "dark";
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  }

  var storedTheme = getStoredTheme();
  if (storedTheme === "dark" || storedTheme === "light") {
    applyTheme(storedTheme);
  } else if (themeToggle) {
    var prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      setStoredTheme(next);
    });
  }

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById("nav-toggle");
  var primaryNav = document.getElementById("primary-navigation");
  var mainNav = primaryNav ? primaryNav.closest(".main-nav") : null;

  function closeMenu() {
    if (!navToggle || !mainNav) return;
    navToggle.setAttribute("aria-expanded", "false");
    mainNav.classList.remove("is-open");
  }

  function openMenu() {
    if (!navToggle || !mainNav) return;
    navToggle.setAttribute("aria-expanded", "true");
    mainNav.classList.add("is-open");
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var expanded = navToggle.getAttribute("aria-expanded") === "true";
      if (expanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Clicking a nav link closes the mobile menu.
    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu();
      });
    });

    // Escape closes the menu and returns focus to the toggle button.
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        navToggle.focus();
      }
    });

    // Collapse the mobile menu automatically if the viewport grows
    // past the breakpoint, so state never gets stuck.
    var mobileQuery = window.matchMedia("(max-width: 720px)");
    function handleViewportChange(event) {
      if (!event.matches) {
        closeMenu();
      }
    }
    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener("change", handleViewportChange);
    }
  }

  /* ---------- Active navigation state ---------- */
  (function markActiveLink() {
    var links = document.querySelectorAll(".nav-list a, .footer-nav-list a");
    var currentPath = window.location.pathname.split("/").pop() || "index.html";

    links.forEach(function (link) {
      var linkPath = link.getAttribute("href");
      if (!linkPath) return;
      var normalizedLink = linkPath.split("/").pop();
      if (
        normalizedLink === currentPath ||
        (currentPath === "" && normalizedLink === "index.html")
      ) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  })();

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var statusRegion = document.getElementById("form-status");

    var validators = {
      name: function (value) {
        return value.trim().length > 0 ? "" : "Please enter your name.";
      },
      email: function (value) {
        var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (value.trim().length === 0) return "Please enter your email address.";
        if (!pattern.test(value.trim())) return "Please enter a valid email address.";
        return "";
      },
      subject: function (value) {
        return value.trim().length > 0 ? "" : "Please enter a subject.";
      },
      message: function (value) {
        return value.trim().length > 0 ? "" : "Please enter a message.";
      }
    };

    function showFieldError(fieldName, message) {
      var field = form.elements[fieldName];
      if (!field) return;
      var wrapper = field.closest(".form-field");
      var errorEl = document.getElementById(fieldName + "-error");
      if (message) {
        if (wrapper) wrapper.classList.add("has-error");
        if (errorEl) errorEl.textContent = message;
        field.setAttribute("aria-invalid", "true");
      } else {
        if (wrapper) wrapper.classList.remove("has-error");
        if (errorEl) errorEl.textContent = "";
        field.removeAttribute("aria-invalid");
      }
    }

    function validateForm() {
      var isValid = true;
      Object.keys(validators).forEach(function (fieldName) {
        var field = form.elements[fieldName];
        if (!field) return;
        var message = validators[fieldName](field.value);
        showFieldError(fieldName, message);
        if (message) isValid = false;
      });
      return isValid;
    }

    // Validate on blur for immediate, non-intrusive feedback.
    Object.keys(validators).forEach(function (fieldName) {
      var field = form.elements[fieldName];
      if (!field) return;
      field.addEventListener("blur", function () {
        var message = validators[fieldName](field.value);
        showFieldError(fieldName, message);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (statusRegion) {
        statusRegion.textContent = "";
        statusRegion.className = "form-status";
      }

      if (!validateForm()) {
        if (statusRegion) {
          statusRegion.textContent =
            "There were problems with your submission. Please review the highlighted fields above.";
          statusRegion.classList.add("error");
        }
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // This is a static, front-end-only site with no server to receive
      // submissions. We clearly present this as a demo state and offer a
      // working mailto: fallback so a real message can still be sent.
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var subject = form.elements.subject.value.trim();
      var message = form.elements.message.value.trim();

      var mailtoLink =
        "mailto:anuragpaul2006@gmail.com" +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(
          message + "\n\n— " + name + " (" + email + ")"
        );

      if (statusRegion) {
        statusRegion.innerHTML =
          "This is a front-end demo, so the form isn't wired up to a server yet. " +
          'To actually reach me, please <a href="' + mailtoLink + '">send this as an email</a> ' +
          "or use the contact details in the panel to the right.";
        statusRegion.classList.add("success");
      }

      form.reset();
    });
  }
})();
