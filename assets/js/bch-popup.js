(function () {
  "use strict";

  // Delay before auto-opening the Send Query popup (in milliseconds).
  // Set to 10 seconds per requirement; change to 30000 for 30 seconds.
  var POPUP_DELAY_MS = 10000;
  var DISMISSED_KEY = "bch_query_popup_dismissed";
  var ARRIVAL_KEY = "bch_site_arrival_ts";

  function buildPopupMarkup() {
    var wrapper = document.createElement("div");
    wrapper.innerHTML = [
      '<button type="button" class="bch-query-fab" data-bs-toggle="modal" data-bs-target="#bchQueryModal" aria-label="Open Send Query form">',
      '  <i class="bi bi-chat-left-text"></i>',
      '  <span>Send Query</span>',
      '</button>',
      '<div class="modal fade bch-modal" id="bchQueryModal" tabindex="-1" aria-labelledby="bchQueryModalLabel" aria-hidden="true">',
      '  <div class="modal-dialog modal-dialog-centered modal-lg">',
      '    <div class="modal-content">',
      '      <div class="bch-modal-header">',
      '        <div>',
      '          <div class="bch-eyebrow bch-eyebrow-light mb-2">Bombay Cloth House</div>',
      '          <h2 id="bchQueryModalLabel">Send Query</h2>',
      '          <p>Share your footwear fabric, lining, interlining or industrial textile requirements.</p>',
      '        </div>',
      '        <button type="button" class="bch-modal-close" data-bs-dismiss="modal" aria-label="Close">',
      '          <i class="bi bi-x-lg"></i>',
      '        </button>',
      '      </div>',
      '      <div class="bch-modal-body">',
      '        <form id="bchPopupQueryForm" novalidate>',
      '          <div class="row g-3">',
      '            <div class="col-md-6">',
      '              <label for="popupName" class="form-label">Full Name *</label>',
      '              <input type="text" id="popupName" name="name" class="form-control" placeholder="Your name" required>',
      '            </div>',
      '            <div class="col-md-6">',
      '              <label for="popupCompany" class="form-label">Company Name</label>',
      '              <input type="text" id="popupCompany" name="company" class="form-control" placeholder="Company / factory name">',
      '            </div>',
      '            <div class="col-md-6">',
      '              <label for="popupEmail" class="form-label">Email Address *</label>',
      '              <input type="email" id="popupEmail" name="email" class="form-control" placeholder="you@company.com" required>',
      '            </div>',
      '            <div class="col-md-6">',
      '              <label for="popupPhone" class="form-label">Phone Number</label>',
      '              <input type="text" id="popupPhone" name="phone" class="form-control" placeholder="+91">',
      '            </div>',
      '            <div class="col-12">',
      '              <label for="popupProduct" class="form-label">Product Category</label>',
      '              <select id="popupProduct" name="product" class="form-select">',
      '                <option value="">Select a textile category</option>',
      '                <option value="Footwear Lining & Upper Fabrics">Footwear Lining &amp; Upper Fabrics</option>',
      '                <option value="Fusible & Coated Interlinings">Fusible &amp; Coated Interlinings</option>',
      '                <option value="Cotton & Polyester Fabrics">Cotton &amp; Polyester Fabrics</option>',
      '                <option value="Non-Woven & Strobel Fabrics">Non-Woven &amp; Strobel Fabrics</option>',
      '                <option value="Foam-Bonded Fabrics">Foam-Bonded Fabrics</option>',
      '                <option value="Canvas & Industrial Textiles">Canvas &amp; Industrial Textiles</option>',
      '              </select>',
      '            </div>',
      '            <div class="col-12">',
      '              <label for="popupMessage" class="form-label">Message / Requirement *</label>',
      '              <textarea id="popupMessage" name="message" class="form-control" rows="4" placeholder="Describe your application, fabric preference or enquiry details" required></textarea>',
      '            </div>',
      '            <div class="col-12 pt-1 d-flex flex-wrap align-items-center justify-content-between gap-3">',
      '              <button type="submit" class="bch-btn-primary">',
      '                <span>Send Query</span>',
      '                <i class="bi bi-arrow-right"></i>',
      '              </button>',
      '              <a href="contact.html" class="small text-muted text-decoration-underline">Or visit our Contact Us page</a>',
      '            </div>',
      '          </div>',
      '          <div id="bchPopupFormStatus" class="bch-form-status" role="status" aria-live="polite"></div>',
      '        </form>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    while (wrapper.firstChild) {
      document.body.appendChild(wrapper.firstChild);
    }
  }

  function initPopup() {
    if (document.body.classList.contains("contact-page")) return;
    if (document.getElementById("bchQueryModal")) return;

    buildPopupMarkup();

    var modalEl = document.getElementById("bchQueryModal");
    var form = document.getElementById("bchPopupQueryForm");
    var status = document.getElementById("bchPopupFormStatus");

    if (modalEl && typeof bootstrap !== "undefined") {
      modalEl.addEventListener("hidden.bs.modal", function () {
        try {
          sessionStorage.setItem(DISMISSED_KEY, "1");
        } catch (err) {
          // Ignore storage restrictions
        }
      });

      var isDismissed = false;
      var arrivalTs = Date.now();
      try {
        isDismissed = sessionStorage.getItem(DISMISSED_KEY) === "1";
        var storedArrival = parseInt(sessionStorage.getItem(ARRIVAL_KEY), 10);
        if (!isNaN(storedArrival)) {
          arrivalTs = storedArrival;
        } else {
          sessionStorage.setItem(ARRIVAL_KEY, String(arrivalTs));
        }
      } catch (err) {
        // Ignore storage restrictions
      }

      if (!isDismissed) {
        var remaining = Math.max(0, POPUP_DELAY_MS - (Date.now() - arrivalTs));
        setTimeout(function () {
          try {
            if (sessionStorage.getItem(DISMISSED_KEY) === "1") return;
          } catch (err) {
            // Ignore
          }
          var modal = bootstrap.Modal.getOrCreateInstance(modalEl);
          modal.show();
        }, remaining);
      }
    }

    if (form && status) {
      if (typeof window.bchAttachQueryForm === "function") {
        window.bchAttachQueryForm(form, status, "Send Query Popup (" + window.location.pathname.split("/").pop() + ")");
      } else {
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          if (!form.checkValidity()) {
            form.classList.add("was-validated");
            status.style.display = "block";
            status.textContent = "Please fill in your name, a valid email address, and your enquiry message.";
            return;
          }
          status.style.display = "block";
          status.textContent = "EmailJS is ready to connect — add your keys in assets/js/bch-email.js to enable live submissions.";
        });
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPopup);
  } else {
    initPopup();
  }
})();
