(function () {
  "use strict";

  var LANG_STORAGE_KEY = "bch_lang_v1";
  var LANG_CODES = ["en", "hi", "ru", "de", "fr", "it", "es", "pt", "nl", "pl", "cs"];
  var LANG_LABELS_EN = {
    "en": "English",
    "hi": "Hindi",
    "ru": "Russian",
    "de": "German",
    "fr": "French",
    "it": "Italian",
    "es": "Spanish",
    "pt": "Portuguese",
    "nl": "Dutch",
    "pl": "Polish",
    "cs": "Czech"
  };

  function getCurrentPage() {
    var path = window.location.pathname.split("/").pop();
    return path && path.length ? path.toLowerCase() : "index.html";
  }

  function getCookie(name) {
    var match = document.cookie.match(new RegExp("(^|;\\s*)" + name + "=([^;]*)"));
    return match ? decodeURIComponent(match[2]) : "";
  }

  function setGoogTransCookie(lang) {
    var host = window.location.hostname;
    if (!lang || lang === "en") {
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      if (host && host.indexOf(".") !== -1) {
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=." + host;
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=" + host;
      }
      return;
    }
    var value = "/en/" + lang;
    document.cookie = "googtrans=" + value + "; path=/";
    if (host && host.indexOf(".") !== -1) {
      document.cookie = "googtrans=" + value + "; path=/; domain=." + host;
    }
  }

  function getSavedLang() {
    var cookieVal = getCookie("googtrans");
    if (cookieVal && cookieVal.indexOf("/en/") === 0) {
      var code = cookieVal.split("/")[2];
      if (LANG_CODES.indexOf(code) !== -1) return code;
    }
    try {
      var stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored && LANG_CODES.indexOf(stored) !== -1) return stored;
    } catch (err) {
      // Ignore storage restrictions
    }
    return "en";
  }

  function getLocalizedLabel(code, activeLang) {
    if (typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function") {
      try {
        var dn = new Intl.DisplayNames([activeLang || "en"], { type: "language" });
        var label = dn.of(code);
        if (label) {
          return label.charAt(0).toUpperCase() + label.slice(1);
        }
      } catch (err) {
        // Fallback to English label
      }
    }
    return LANG_LABELS_EN[code] || code.toUpperCase();
  }

  function updateSelectLabels(selectEl, activeLang) {
    if (!selectEl) return;
    var lang = activeLang || selectEl.value || "en";
    var options = selectEl.querySelectorAll("option");
    options.forEach(function (opt) {
      // Always show full localized language names on every screen size
      opt.textContent = getLocalizedLabel(opt.value, lang);
    });
    var labelEl = document.getElementById("bchLangLabel");
    if (labelEl) {
      labelEl.textContent = lang.toUpperCase();
    }
  }

  function applyGoogleLanguage(lang) {
    var attempts = 0;
    function trySet() {
      var gtCombo = document.querySelector(".goog-te-combo");
      if (gtCombo) {
        gtCombo.value = lang === "en" ? "" : lang;
        gtCombo.dispatchEvent(new Event("change"));
        return true;
      }
      attempts++;
      if (attempts < 30) {
        setTimeout(trySet, 200);
      }
      return false;
    }
    return trySet();
  }

  function loadGoogleTranslateScript() {
    if (document.getElementById("bch-gt-script")) return;
    window.googleTranslateElementInit = function () {
      var mount = document.getElementById("google_translate_element");
      if (!mount || typeof google === "undefined" || !google.translate) return;
      new google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: LANG_CODES.join(","),
          autoDisplay: false
        },
        "google_translate_element"
      );
      var saved = getSavedLang();
      if (saved && saved !== "en") {
        applyGoogleLanguage(saved);
      }
    };
    var script = document.createElement("script");
    script.id = "bch-gt-script";
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.body.appendChild(script);
  }

  function wireLanguageSwitcher() {
    var selectEl = document.getElementById("bchLangSelect");
    if (!selectEl || selectEl.dataset.bchLangBound) return;
    selectEl.dataset.bchLangBound = "1";

    var saved = getSavedLang();
    updateSelectLabels(selectEl, saved);
    selectEl.value = saved;

    // Load Google Translate immediately if a non-English language is already active,
    // otherwise wait until the user interacts (or briefly after load) for snappy performance.
    if (saved !== "en") {
      setGoogTransCookie(saved);
      loadGoogleTranslateScript();
    } else {
      selectEl.addEventListener("focus", loadGoogleTranslateScript, { once: true });
      selectEl.addEventListener("pointerdown", loadGoogleTranslateScript, { once: true });
    }

    selectEl.addEventListener("change", function () {
      var lang = selectEl.value || "en";
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch (err) {
        // Ignore storage restrictions
      }
      setGoogTransCookie(lang);
      updateSelectLabels(selectEl, lang);
      if (lang === "en") {
        window.location.reload();
        return;
      }
      loadGoogleTranslateScript();
      applyGoogleLanguage(lang);
    });

    window.addEventListener("resize", function () {
      updateSelectLabels(selectEl, selectEl.value || "en");
    });
  }

  function wireHeaderInteractions() {
    var currentPage = getCurrentPage();
    var categoryPages = [
      "shoe-lining-fabrics.html",
      "upper-fabrics.html",
      "interlinings-reinforcement.html",
      "non-woven-fabrics-fillers.html"
    ];
    var navLinks = document.querySelectorAll("#navmenu > ul > li > a");
    navLinks.forEach(function (link) {
      var href = (link.getAttribute("href") || "").split("#")[0].toLowerCase();
      var isActive =
        href === currentPage ||
        (currentPage === "" && href === "index.html") ||
        (href === "products.html" && categoryPages.indexOf(currentPage) !== -1);
      if (isActive) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });

    var dropdownToggles = document.querySelectorAll("#navmenu .toggle-dropdown");
    dropdownToggles.forEach(function (icon) {
      if (icon.dataset.bchBound) return;
      icon.dataset.bchBound = "1";
      icon.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var parentLink = icon.parentNode;
        var submenu = parentLink.nextElementSibling;
        parentLink.classList.toggle("active");
        if (submenu) submenu.classList.toggle("dropdown-active");
      });
    });

    var allLinks = document.querySelectorAll("#navmenu a");
    var toggleBtn = document.querySelector(".mobile-nav-toggle");
    if (toggleBtn && !toggleBtn.dataset.bchBound) {
      toggleBtn.dataset.bchBound = "1";
      toggleBtn.addEventListener("click", function () {
        document.body.classList.toggle("mobile-nav-active");
        toggleBtn.classList.toggle("bi-list");
        toggleBtn.classList.toggle("bi-x");
      });
    }

    allLinks.forEach(function (link) {
      if (link.dataset.bchBound) return;
      link.dataset.bchBound = "1";
      link.addEventListener("click", function () {
        if (document.body.classList.contains("mobile-nav-active") && toggleBtn) {
          document.body.classList.remove("mobile-nav-active");
          toggleBtn.classList.add("bi-list");
          toggleBtn.classList.remove("bi-x");
        }
      });
    });

    var navmenuEl = document.getElementById("navmenu");
    if (navmenuEl && !navmenuEl.dataset.bchBackdropBound) {
      navmenuEl.dataset.bchBackdropBound = "1";
      navmenuEl.addEventListener("click", function (e) {
        if (e.target === navmenuEl && document.body.classList.contains("mobile-nav-active") && toggleBtn) {
          document.body.classList.remove("mobile-nav-active");
          toggleBtn.classList.add("bi-list");
          toggleBtn.classList.remove("bi-x");
        }
      });
    }

    // Hide header on scroll down, reveal smoothly on scroll up or near top
    var headerEl = document.getElementById("header");
    if (headerEl && !headerEl.dataset.bchScrollBound) {
      headerEl.dataset.bchScrollBound = "1";
      var lastScrollY = window.scrollY || 0;
      var ticking = false;

      window.addEventListener("scroll", function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          var currentY = window.scrollY || 0;
          var menuOpen = document.body.classList.contains("mobile-nav-active");

          if (menuOpen || currentY <= 120) {
            headerEl.classList.remove("bch-header-hidden");
          } else if (currentY > lastScrollY + 18 && currentY > 180) {
            headerEl.classList.add("bch-header-hidden");
          } else if (currentY < lastScrollY - 10) {
            headerEl.classList.remove("bch-header-hidden");
          }

          lastScrollY = currentY <= 0 ? 0 : currentY;
          ticking = false;
        });
      }, { passive: true });
    }
  }

  function injectFragment(mountId, url, onDone) {
    var mount = document.getElementById(mountId);
    if (!mount) return;

    fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error("Failed to load " + url);
        return res.text();
      })
      .then(function (html) {
        mount.outerHTML = html;
        if (typeof onDone === "function") onDone();
      })
      .catch(function (err) {
        console.error(err);
      });
  }

  function loadSharedLayout() {
    var pending = 2;
    function onFragmentReady() {
      pending--;
      if (pending === 0) {
        wireLanguageSwitcher();
      }
    }
    injectFragment("bch-header-mount", "header.html?v=11", function () {
      wireHeaderInteractions();
      onFragmentReady();
    });
    injectFragment("bch-footer-mount", "footer.html?v=7", onFragmentReady);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadSharedLayout);
  } else {
    loadSharedLayout();
  }
})();
