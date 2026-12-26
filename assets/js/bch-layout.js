(function () {
  "use strict";

  function getCurrentPage() {
    var path = window.location.pathname.split("/").pop();
    return path && path.length ? path.toLowerCase() : "index.html";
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
    injectFragment("bch-header-mount", "header.html?v=3", wireHeaderInteractions);
    injectFragment("bch-footer-mount", "footer.html?v=3");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadSharedLayout);
  } else {
    loadSharedLayout();
  }
})();
