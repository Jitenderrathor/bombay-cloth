(function () {
  "use strict";

  /**
   * EmailJS Configuration for Bombay Cloth House (BCH)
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

  function setStatus(el, text, type) {
    el.classList.remove("is-error", "is-success", "is-sending");
    if (type) el.classList.add("is-" + type);
    el.style.display = "block";
    el.textContent = text;
  }

  function markField(field, ok) {
    if (!field) return;
    field.classList.remove("is-valid", "is-invalid");
    field.classList.add(ok ? "is-valid" : "is-invalid");
  }

  function validateQueryForm(form) {
    var errors = [];
    var firstInvalid = null;

    var nameField = form.elements.name;
    var emailField = form.elements.email;
    var phoneField = form.elements.phone;
    var companyField = form.elements.company;
    var productField = form.elements.product;
    var messageField = form.elements.message;

    // Name: required, min 2 characters, must contain at least one letter
    var nameVal = nameField ? nameField.value.trim() : "";
    var nameOk = nameVal.length >= 2 && /[a-zA-Z]/.test(nameVal);
    markField(nameField, nameOk);
    if (!nameOk) {
      errors.push("Enter your name (at least 2 characters).");
      if (!firstInvalid) firstInvalid = nameField;
    }

    // Email: required, valid format
    var emailVal = emailField ? emailField.value.trim() : "";
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal);
    markField(emailField, emailOk);
    if (!emailOk) {
      errors.push("Enter a valid email address.");
      if (!firstInvalid) firstInvalid = emailField;
    }

    // Mobile Number: required, 10-15 digits
    var phoneVal = phoneField ? phoneField.value.trim() : "";
    var cleanedPhone = phoneVal.replace(/[\s\-().]/g, "");
    var phoneOk = /^\+?\d{10,15}$/.test(cleanedPhone);
    markField(phoneField, phoneOk);
    if (!phoneOk) {
      errors.push("Enter a valid mobile number (10 to 15 digits).");
      if (!firstInvalid) firstInvalid = phoneField;
    }

    // Company: required, min 2 characters
    var companyVal = companyField ? companyField.value.trim() : "";
    var companyOk = companyVal.length >= 2;
    markField(companyField, companyOk);
    if (!companyOk) {
      errors.push("Enter your company name.");
      if (!firstInvalid) firstInvalid = companyField;
    }

    // Product Interested In: required
    var productVal = productField ? productField.value.trim() : "";
    var productOk = productVal.length > 0;
    markField(productField, productOk);
    if (!productOk) {
      errors.push("Select a product category.");
      if (!firstInvalid) firstInvalid = productField;
    }

    // Message: required, min 10 characters
    var msgVal = messageField ? messageField.value.trim() : "";
    var msgOk = msgVal.length >= 10;
    markField(messageField, msgOk);
    if (!msgOk) {
      errors.push("Enter your message (at least 10 characters).");
      if (!firstInvalid) firstInvalid = messageField;
    }

    return {
      valid: errors.length === 0,
      errors: errors,
      firstInvalid: firstInvalid
    };
  }

  /**
   * Shared strict validation & EmailJS submit handler for both
   * the Contact Us form and the Send Query popup.
   */
  window.bchAttachQueryForm = function (form, statusEl, sourcePage) {
    if (!form || !statusEl) return;

    var isSending = false;

    // Clear invalid highlight immediately when user corrects a field
    ["input", "change"].forEach(function (evt) {
      form.addEventListener(evt, function (e) {
        if (e.target && e.target.classList && e.target.classList.contains("is-invalid")) {
          e.target.classList.remove("is-invalid");
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (isSending) return;

      var result = validateQueryForm(form);
      if (!result.valid) {
        setStatus(statusEl, "Please fix the following: " + result.errors.join(" "), "error");
        if (result.firstInvalid && typeof result.firstInvalid.focus === "function") {
          result.firstInvalid.focus();
        }
        return;
      }

      var cfg = window.BCH_EMAILJS_CONFIG;
      if (!isConfigured(cfg) || typeof emailjs === "undefined") {
        setStatus(statusEl, "Email service is not loaded right now. Please refresh or call +91-9999427788.", "error");
        return;
      }

      isSending = true;
      var submitBtn = form.querySelector('button[type="submit"]');
      var originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Sending...</span>';
      }

      setStatus(statusEl, "Sending your enquiry...", "sending");

      var rawMessage = (form.elements.message && form.elements.message.value.trim()) || "";
      var quantity = (form.elements.quantity && form.elements.quantity.value.trim()) || "";
      var fullMessage = quantity
        ? "Quantity Required: " + quantity + "\n\n" + rawMessage
        : rawMessage;

      var templateParams = {
        name: form.elements.name.value.trim(),
        company: (form.elements.company && form.elements.company.value.trim()) || "Not provided",
        email: form.elements.email.value.trim(),
        phone: (form.elements.phone && form.elements.phone.value.trim()) || "Not provided",
        product: (form.elements.product && form.elements.product.value) || "General Enquiry",
        message: fullMessage,
        source_page: sourcePage || document.title
      };

      emailjs.init({ publicKey: cfg.PUBLIC_KEY });
      emailjs
        .send(cfg.SERVICE_ID, cfg.TEMPLATE_ID, templateParams)
        .then(function () {
          setStatus(statusEl, "Thank you! Your enquiry has been sent to Bombay Cloth House.", "success");
          form.reset();
          form.querySelectorAll(".is-valid, .is-invalid").forEach(function (el) {
            el.classList.remove("is-valid", "is-invalid");
          });
        })
        .catch(function (err) {
          console.error("EmailJS error:", err);
          setStatus(statusEl, "Could not send your enquiry right now. Please try again or call +91-9999427788.", "error");
        })
        .finally(function () {
          isSending = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHtml;
          }
        });
    });
  };
})();
