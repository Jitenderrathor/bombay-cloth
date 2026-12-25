(function () {
  "use strict";

  /**
   * EmailJS Configuration for Bombay Cloth House (BCH)
   * Replace the three placeholder values below with your actual EmailJS IDs
   * from https://dashboard.emailjs.com/
   */
  window.BCH_EMAILJS_CONFIG = {
    PUBLIC_KEY: "g2w1vt6UN1AH6QqGy",
    SERVICE_ID: "service_8kjvtu3",
    TEMPLATE_ID: "template_wvqheea"
  };

  function isConfigured(cfg) {
    return (
      cfg &&
      cfg.PUBLIC_KEY && cfg.PUBLIC_KEY.indexOf("YOUR_") !== 0 &&
      cfg.SERVICE_ID && cfg.SERVICE_ID.indexOf("YOUR_") !== 0 &&
      cfg.TEMPLATE_ID && cfg.TEMPLATE_ID.indexOf("YOUR_") !== 0
    );
  }

  /**
   * Shared submit handler for both the Contact Us form and the Send Query popup.
   * Sends these exact template variables to EmailJS:
   *   name, company, email, phone, product, message, source_page
   */
  window.bchAttachQueryForm = function (form, statusEl, sourcePage) {
    if (!form || !statusEl) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        statusEl.style.display = "block";
        statusEl.textContent = "Please fill in your name, a valid email address, and your enquiry message.";
        return;
      }

      var cfg = window.BCH_EMAILJS_CONFIG;
      if (!isConfigured(cfg) || typeof emailjs === "undefined") {
        statusEl.style.display = "block";
        statusEl.textContent = "EmailJS is ready to connect — add your PUBLIC_KEY, SERVICE_ID, and TEMPLATE_ID in assets/js/bch-email.js to enable live submissions.";
        return;
      }

      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      statusEl.style.display = "block";
      statusEl.textContent = "Sending your enquiry...";

      var rawMessage = (form.elements.message && form.elements.message.value.trim()) || "";
      var quantity = (form.elements.quantity && form.elements.quantity.value.trim()) || "";
      var fullMessage = quantity
        ? "Quantity Required: " + quantity + "\n\n" + rawMessage
        : rawMessage;

      var templateParams = {
        name: (form.elements.name && form.elements.name.value.trim()) || "",
        company: (form.elements.company && form.elements.company.value.trim()) || "Not provided",
        email: (form.elements.email && form.elements.email.value.trim()) || "",
        phone: (form.elements.phone && form.elements.phone.value.trim()) || "Not provided",
        product: (form.elements.product && form.elements.product.value) || "General Enquiry",
        message: fullMessage,
        source_page: sourcePage || document.title
      };

      emailjs.init({ publicKey: cfg.PUBLIC_KEY });
      emailjs
        .send(cfg.SERVICE_ID, cfg.TEMPLATE_ID, templateParams)
        .then(function () {
          statusEl.style.display = "block";
          statusEl.textContent = "Thank you! Your enquiry has been sent to Bombay Cloth House.";
          form.reset();
          form.classList.remove("was-validated");
        })
        .catch(function (err) {
          console.error("EmailJS error:", err);
          statusEl.style.display = "block";
          statusEl.textContent = "Sorry, something went wrong while sending your enquiry. Please try again.";
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  };
})();
