(function () {
  "use strict";

  function getCurrentPage() {
    var path = window.location.pathname.split("/").pop();
    return path && path.length ? path.toLowerCase() : "index.html";
  }

  function wireHeaderInteractions() {
    var currentPage = getCurrentPage();
    var navLinks = document.querySelectorAll("#navmenu a");
    navLinks.forEach(function (link) {
      var href = (link.getAttribute("href") || "").split("#")[0].toLowerCase();
      if (href === currentPage || (currentPage === "" && href === "index.html")) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });

    var toggleBtn = document.querySelector(".mobile-nav-toggle");
    if (toggleBtn && !toggleBtn.dataset.bchBound) {
      toggleBtn.dataset.bchBound = "1";
      toggleBtn.addEventListener("click", function () {
        document.body.classList.toggle("mobile-nav-active");
        toggleBtn.classList.toggle("bi-list");
        toggleBtn.classList.toggle("bi-x");
      });
    }

    navLinks.forEach(function (link) {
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
    injectFragment("bch-header-mount", "header.html", wireHeaderInteractions);
    injectFragment("bch-footer-mount", "footer.html");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadSharedLayout);
  } else {
    loadSharedLayout();
  }
})();
