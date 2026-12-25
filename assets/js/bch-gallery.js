(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var filterBars = document.querySelectorAll("[data-bch-filter-bar]");
    filterBars.forEach(function (bar) {
      var targetSelector = bar.getAttribute("data-bch-filter-bar");
      var container = document.querySelector(targetSelector);
      if (!container) return;

      var items = container.querySelectorAll(".bch-gallery-item");
      var buttons = bar.querySelectorAll(".bch-filter-btn");

      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var filter = btn.getAttribute("data-filter") || "all";

          buttons.forEach(function (b) {
            b.classList.remove("is-active");
            b.setAttribute("aria-pressed", "false");
          });
          btn.classList.add("is-active");
          btn.setAttribute("aria-pressed", "true");

          items.forEach(function (item) {
            var cat = item.getAttribute("data-category") || "";
            if (filter === "all" || cat === filter) {
              item.classList.remove("is-hidden");
            } else {
              item.classList.add("is-hidden");
            }
          });
        });
      });
    });
  });
})();
