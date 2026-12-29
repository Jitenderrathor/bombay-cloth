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

  /**
   * Google reCAPTCHA v2 ("I'm not a robot") public site key.
   * NOTE: Never place the reCAPTCHA secret key in client-side code.
   * Configure the secret key in your EmailJS dashboard for server-side verification.
   */
  window.BCH_RECAPTCHA_SITE_KEY = "6Le5FVQuAAAAAFo4Lsjr5lpXLqNnr_CRYnqxkL1n";

  var recaptchaState = {
    loading: false,
    loaded: false,
    failed: false,
    queue: [],
    challengeHandlerInitialized: false
  };

  function flushRecaptchaQueue() {
    var callbacks = recaptchaState.queue.slice();
    recaptchaState.queue = [];
    callbacks.forEach(function (fn) {
      try {
        fn();
      } catch (err) {
        console.error("reCAPTCHA init callback error:", err);
      }
    });
  }

  function loadRecaptchaScript(onReady) {
    if (typeof onReady === "function") {
      if (recaptchaState.loaded && typeof window.grecaptcha !== "undefined" && typeof window.grecaptcha.render === "function") {
        onReady();
        return;
      }
      recaptchaState.queue.push(onReady);
    }

    if (recaptchaState.loaded || recaptchaState.loading) return;

    if (typeof window.grecaptcha !== "undefined" && typeof window.grecaptcha.render === "function") {
      recaptchaState.loaded = true;
      flushRecaptchaQueue();
      return;
    }

    recaptchaState.loading = true;
    window.__bchOnRecaptchaLoad = function () {
      recaptchaState.loading = false;
      recaptchaState.loaded = true;
      recaptchaState.failed = false;
      flushRecaptchaQueue();
    };

    var script = document.createElement("script");
    script.src = "https://www.google.com/recaptcha/api.js?onload=__bchOnRecaptchaLoad&render=explicit";
    script.async = true;
    script.defer = true;
    script.onerror = function () {
      recaptchaState.loading = false;
      recaptchaState.failed = true;
      flushRecaptchaQueue();
    };
    document.head.appendChild(script);
  }

  /**
   * Centers and scales Google's injected reCAPTCHA v2 challenge popup on mobile
   * or narrow/short viewports so tiles and the VERIFY button never overflow offscreen.
   */
  function initRecaptchaChallengeHandler() {
    if (recaptchaState.challengeHandlerInitialized) return;
    if (typeof window === "undefined" || typeof document === "undefined") return;
    recaptchaState.challengeHandlerInitialized = true;

    function adjustPopups() {
      var iframes = document.querySelectorAll(
        'iframe[src*="recaptcha/api2/bframe"], iframe[title*="recaptcha challenge"]'
      );

      iframes.forEach(function (iframe) {
        var container = iframe.parentElement;
        while (container && container.parentElement && container.parentElement !== document.body) {
          if (container.style && container.style.zIndex === "2000000000") {
            break;
          }
          container = container.parentElement;
        }

        if (!container || container === document.body) {
          container = (iframe.closest && iframe.closest('div[style*="2000000000"]')) || iframe.parentElement;
        }
        if (!container || !container.style) return;

        var vw = window.innerWidth;
        var vh = window.innerHeight;
        var rect = container.getBoundingClientRect();
        var isSmallScreen = vw < 440 || vh < 600;
        var isOverflowing = rect.right > vw || rect.left < 0;

        if (isSmallScreen || isOverflowing) {
          var padding = 16;
          var scaleW = (vw - padding) / 400;
          var scaleH = (vh - padding) / 580;
          var scale = Math.min(1, Math.max(0.6, Math.min(scaleW, scaleH)));

          container.style.setProperty("position", "fixed", "important");
          container.style.setProperty("top", "50%", "important");
          container.style.setProperty("left", "50%", "important");
          container.style.setProperty("transform", "translate(-50%, -50%) scale(" + scale.toFixed(3) + ")", "important");
          container.style.setProperty("-webkit-transform", "translate(-50%, -50%) scale(" + scale.toFixed(3) + ")", "important");
          container.style.setProperty("transform-origin", "center center", "important");
          container.style.setProperty("-webkit-transform-origin", "center center", "important");
          container.style.setProperty("max-width", "100vw", "important");
          container.style.setProperty("box-sizing", "border-box", "important");

          var arrows = container.querySelectorAll(".g-recaptcha-bubble-arrow");
          arrows.forEach(function (arrow) {
            arrow.style.setProperty("display", "none", "important");
          });
        }
      });
    }

    adjustPopups();

    if (typeof MutationObserver !== "undefined" && document.body) {
      var observer = new MutationObserver(adjustPopups);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class"]
      });
    }

    window.addEventListener("resize", adjustPopups);
    window.addEventListener("orientationchange", adjustPopups);
  }

  /**
   * Builds a responsive wrapper around a reCAPTCHA v2 checkbox widget (304x78px)
   * that scales down proportionally when its container is narrower than 304px.
   */
  function buildResponsiveRecaptcha(slotEl) {
    slotEl.innerHTML = "";

    var container = document.createElement("div");
    container.className = "bch-recaptcha-container";

    var scaler = document.createElement("div");
    scaler.className = "bch-recaptcha-scaler";

    var inner = document.createElement("div");
    inner.className = "bch-recaptcha-inner";

    var widgetEl = document.createElement("div");
    widgetEl.className = "bch-recaptcha-widget";

    var errorEl = document.createElement("div");
    errorEl.className = "bch-recaptcha-error";
    errorEl.setAttribute("role", "alert");
    errorEl.setAttribute("aria-live", "polite");

    inner.appendChild(widgetEl);
    scaler.appendChild(inner);
    container.appendChild(scaler);
    slotEl.appendChild(container);
    slotEl.appendChild(errorEl);

    function setError(msg) {
      if (msg) {
        container.classList.add("is-invalid");
        errorEl.textContent = msg;
        errorEl.classList.add("is-visible");
      } else {
        container.classList.remove("is-invalid");
        errorEl.textContent = "";
        errorEl.classList.remove("is-visible");
      }
    }

    function updateScale() {
      var parentWidth = (container.parentElement && container.parentElement.clientWidth) || container.clientWidth;
      var scale = 1;
      if (parentWidth > 0 && parentWidth < 304) {
        scale = Math.min(1, Math.max(0.65, (parentWidth - 4) / 304));
        scale = Number(scale.toFixed(3));
      }

      scaler.style.width = Math.round(304 * scale) + "px";
      scaler.style.height = Math.round(78 * scale) + "px";
      inner.style.transform = "scale(" + scale + ")";
      inner.style.webkitTransform = "scale(" + scale + ")";
    }

    updateScale();

    if (typeof ResizeObserver !== "undefined") {
      var targetEl = container.parentElement || container;
      var ro = new ResizeObserver(updateScale);
      ro.observe(targetEl);
    }

    window.addEventListener("resize", updateScale);
    window.addEventListener("orientationchange", updateScale);

    return {
      container: container,
      widgetEl: widgetEl,
      errorEl: errorEl,
      setError: setError,
      updateScale: updateScale
    };
  }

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

  function setFieldError(field, msg) {
    if (!field || !field.parentElement) return;
    var errEl = field.parentElement.querySelector(".bch-field-error");
    if (msg) {
      if (!errEl) {
        errEl = document.createElement("div");
        errEl.className = "bch-field-error";
        errEl.setAttribute("role", "alert");
        field.parentElement.appendChild(errEl);
      }
      errEl.textContent = msg;
      errEl.classList.add("is-visible");
    } else if (errEl) {
      errEl.textContent = "";
      errEl.classList.remove("is-visible");
    }
  }

  function markField(field, ok, msg) {
    if (!field) return;
    field.classList.remove("is-valid", "is-invalid");
    field.classList.add(ok ? "is-valid" : "is-invalid");
    setFieldError(field, ok ? "" : msg);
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
    markField(nameField, nameOk, "Enter your name (at least 2 characters).");
    if (!nameOk) {
      errors.push("Enter your name (at least 2 characters).");
      if (!firstInvalid) firstInvalid = nameField;
    }

    // Email: required, valid format
    var emailVal = emailField ? emailField.value.trim() : "";
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal);
    markField(emailField, emailOk, "Enter a valid email address.");
    if (!emailOk) {
      errors.push("Enter a valid email address.");
      if (!firstInvalid) firstInvalid = emailField;
    }

    // Mobile Number: required, 10-15 digits
    var phoneVal = phoneField ? phoneField.value.trim() : "";
    var cleanedPhone = phoneVal.replace(/[\s\-().]/g, "");
    var phoneOk = /^\+?\d{10,15}$/.test(cleanedPhone);
    markField(phoneField, phoneOk, "Enter a valid mobile number (10 to 15 digits).");
    if (!phoneOk) {
      errors.push("Enter a valid mobile number (10 to 15 digits).");
      if (!firstInvalid) firstInvalid = phoneField;
    }

    // Company: optional
    if (companyField) {
      companyField.classList.remove("is-valid", "is-invalid");
      if (companyField.value.trim().length > 0) {
        companyField.classList.add("is-valid");
      }
    }

    // Product Interested In: required
    var productVal = productField ? productField.value.trim() : "";
    var productOk = productVal.length > 0;
    markField(productField, productOk, "Select a product category.");
    if (!productOk) {
      errors.push("Select a product category.");
      if (!firstInvalid) firstInvalid = productField;
    }

    // Message: optional
    if (messageField) {
      messageField.classList.remove("is-valid", "is-invalid");
      if (messageField.value.trim().length > 0) {
        messageField.classList.add("is-valid");
      }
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
    var recaptchaSlot = form.querySelector("[data-bch-recaptcha]");
    var recaptchaWidgetId = null;
    var recaptchaToken = "";
    var recaptchaUI = null;

    // Inject hidden honeypot field to trap automated spam bots
    var honeypotInput = form.querySelector('input[name="website"]');
    if (!honeypotInput) {
      var hpWrap = document.createElement("div");
      hpWrap.className = "bch-hp-field";
      hpWrap.setAttribute("aria-hidden", "true");

      var hpLabel = document.createElement("label");
      hpLabel.textContent = "Leave this field blank";

      honeypotInput = document.createElement("input");
      honeypotInput.type = "text";
      honeypotInput.name = "website";
      honeypotInput.tabIndex = -1;
      honeypotInput.setAttribute("autocomplete", "off");

      hpWrap.appendChild(hpLabel);
      hpWrap.appendChild(honeypotInput);
      form.appendChild(hpWrap);
    }

    if (recaptchaSlot && window.BCH_RECAPTCHA_SITE_KEY) {
      initRecaptchaChallengeHandler();
      recaptchaUI = buildResponsiveRecaptcha(recaptchaSlot);

      var modalEl = form.closest && form.closest(".modal");
      if (modalEl) {
        modalEl.addEventListener("shown.bs.modal", function () {
          if (recaptchaUI && typeof recaptchaUI.updateScale === "function") {
            recaptchaUI.updateScale();
          }
        });
      }

      loadRecaptchaScript(function () {
        if (recaptchaWidgetId !== null) return;
        if (typeof window.grecaptcha === "undefined" || typeof window.grecaptcha.render !== "function") {
          return;
        }
        try {
          recaptchaWidgetId = window.grecaptcha.render(recaptchaUI.widgetEl, {
            sitekey: window.BCH_RECAPTCHA_SITE_KEY,
            theme: "light",
            callback: function (token) {
              recaptchaToken = token || "";
              recaptchaUI.setError("");
            },
            "expired-callback": function () {
              recaptchaToken = "";
            },
            "error-callback": function () {
              recaptchaToken = "";
            }
          });
          recaptchaUI.updateScale();
        } catch (err) {
          console.error("reCAPTCHA render error:", err);
        }
      });
    }

    function resetRecaptcha() {
      recaptchaToken = "";
      if (recaptchaUI) {
        recaptchaUI.setError("");
      }
      if (
        recaptchaWidgetId !== null &&
        typeof window.grecaptcha !== "undefined" &&
        typeof window.grecaptcha.reset === "function"
      ) {
        try {
          window.grecaptcha.reset(recaptchaWidgetId);
        } catch (err) {
          console.error("reCAPTCHA reset error:", err);
        }
      }
    }

    // Clear invalid highlight and inline error immediately when user corrects a field
    ["input", "change"].forEach(function (evt) {
      form.addEventListener(evt, function (e) {
        if (e.target && e.target.classList && e.target.classList.contains("is-invalid")) {
          e.target.classList.remove("is-invalid");
          setFieldError(e.target, "");
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (isSending) return;

      // 0. Honeypot check: silently drop automated spam submissions without calling EmailJS
      if (honeypotInput && honeypotInput.value.trim() !== "") {
        setStatus(statusEl, "Thank you! Your enquiry has been sent to Bombay Cloth House.", "success");
        form.reset();
        form.querySelectorAll(".is-valid, .is-invalid").forEach(function (el) {
          el.classList.remove("is-valid", "is-invalid");
        });
        form.querySelectorAll(".bch-field-error").forEach(function (el) {
          el.textContent = "";
          el.classList.remove("is-visible");
        });
        resetRecaptcha();
        return;
      }

      // 1. Validate required form fields first
      var result = validateQueryForm(form);
      if (!result.valid) {
        if (recaptchaUI) {
          recaptchaUI.setError("");
        }
        // Hide bottom summary banner since each invalid field shows its own inline error
        statusEl.classList.remove("is-error", "is-success", "is-sending");
        statusEl.style.display = "none";
        statusEl.textContent = "";
        if (result.firstInvalid && typeof result.firstInvalid.focus === "function") {
          result.firstInvalid.focus();
        }
        return;
      }

      // 2. Only check reCAPTCHA after all form fields are valid
      var currentToken = recaptchaToken;
      if (recaptchaSlot && window.BCH_RECAPTCHA_SITE_KEY) {
        var recaptchaErrMsg = "";
        if (recaptchaState.failed) {
          recaptchaErrMsg = "Could not load reCAPTCHA. Please refresh the page or call +91-9999427787.";
        } else if (recaptchaWidgetId === null || typeof window.grecaptcha === "undefined") {
          recaptchaErrMsg = "reCAPTCHA is still loading. Please wait a moment and try again.";
        } else {
          try {
            currentToken = window.grecaptcha.getResponse(recaptchaWidgetId) || recaptchaToken;
          } catch (err) {
            currentToken = recaptchaToken;
          }
          if (!currentToken) {
            recaptchaErrMsg = 'Please check "I\'m not a robot" to verify before submitting.';
          }
        }

        if (recaptchaUI) {
          recaptchaUI.setError(recaptchaErrMsg);
        }

        if (recaptchaErrMsg) {
          // Hide the bottom status banner so the message only appears once below the reCAPTCHA box
          statusEl.classList.remove("is-error", "is-success", "is-sending");
          statusEl.style.display = "none";
          statusEl.textContent = "";
          if (recaptchaSlot && typeof recaptchaSlot.scrollIntoView === "function") {
            recaptchaSlot.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          return;
        }
      }

      var cfg = window.BCH_EMAILJS_CONFIG;
      if (!isConfigured(cfg) || typeof emailjs === "undefined") {
        setStatus(statusEl, "Email service is not loaded right now. Please refresh or call +91-9999427787.", "error");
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

      var rawMessage = (form.elements.message && form.elements.message.value.trim()) || "Not provided";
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
        source_page: sourcePage || document.title,
        "g-recaptcha-response": currentToken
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
          form.querySelectorAll(".bch-field-error").forEach(function (el) {
            el.textContent = "";
            el.classList.remove("is-visible");
          });
          resetRecaptcha();
        })
        .catch(function (err) {
          console.error("EmailJS error:", err);
          setStatus(statusEl, "Could not send your enquiry right now. Please try again or call +91-9999427787.", "error");
          resetRecaptcha();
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
