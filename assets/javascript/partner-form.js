/*!
 * Partner With Us form -> email via EmailJS (https://www.emailjs.com)
 * Paste your 3 EmailJS values below.
 */
(function () {
  "use strict";

  // ---- CONFIG: paste from your EmailJS dashboard -------------------------
  var EMAILJS_PUBLIC_KEY  = "bRJ5gR3ozsy-Zfle6";   // Account > General > Public Key
  var EMAILJS_SERVICE_ID  = "service_g8ur1ou";   // Email Services > Service ID
  var EMAILJS_TEMPLATE_ID = "template_qkus6da";  // Email Templates > Template ID
  var EMAILJS_REPLY_TEMPLATE_ID = "template_ry2jvb9"; // the auto-reply template
  var FALLBACK_EMAIL      = "smartatechindia@gmail.com"; // shown if sending fails
  var COOLDOWN_MS         = 60 * 1000;           // basic spam guard: 1 submit / minute
  // ------------------------------------------------------------------------

  var form = document.getElementById("partnerForm");
  if (!form) return;

  var configured = EMAILJS_PUBLIC_KEY.indexOf("YOUR_") !== 0 &&
                   EMAILJS_SERVICE_ID.indexOf("YOUR_") !== 0 &&
                   EMAILJS_TEMPLATE_ID.indexOf("YOUR_") !== 0;
  if (window.emailjs && configured) window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

  // The toast lives in layouts/footer.html (injected after load), so look it up when needed.
  function notify(msg, ok) {
    var toast = document.getElementById("toast");
    var toastMsg = document.getElementById("toastMsg");
    if (!toast || !toastMsg) { alert(msg); return; }
    toastMsg.textContent = msg;
    var icon = toast.querySelector("i");
    if (icon) icon.className = ok ? "fa-solid fa-circle-check" : "fa-solid fa-circle-exclamation";
    toast.classList.add("show");
    setTimeout(function () { toast.classList.remove("show"); }, ok ? 3500 : 7000);
  }

  function setBusy(busy) {
    var btn = form.querySelector('button[type="submit"]');
    if (!btn) return;
    btn.disabled = busy;
    btn.style.opacity = busy ? ".6" : "";
    btn.lastChild.textContent = busy ? "Sending…" : "Submit";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (form.website_hp && form.website_hp.value) return; // bot: silently ignore

    var last = 0;
    try { last = Number(localStorage.getItem("bw_partner_last") || 0); } catch (_) {}
    if (Date.now() - last < COOLDOWN_MS) {
      notify("Please wait a minute before sending another request.", false);
      return;
    }
    if (!window.emailjs || !configured) {
      console.error("[binwin] EmailJS not loaded or IDs not set in partner-form.js");
      notify("Sorry, we couldn't send this right now. Please email " + FALLBACK_EMAIL + ".", false);
      return;
    }

    var v = function (n) { return (form.elements[n] && form.elements[n].value || "").trim(); };
    var params = {
      org_name: v("org_name"), contact_person: v("contact_person"), org_type: v("org_type") || "—",
      city: v("city"), state: v("state"), email: v("email"), phone: v("phone"),
      profile_link: v("profile_link") || "—", message: v("message"),
      submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST",
      page: location.href
    };

    setBusy(true);
    window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params)
      .then(function () {
        // Auto-reply to the visitor. If this fails, the inquiry still counts as sent.
        if (!EMAILJS_REPLY_TEMPLATE_ID || EMAILJS_REPLY_TEMPLATE_ID.indexOf("YOUR_") === 0) return;
        return window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_REPLY_TEMPLATE_ID, params)
          .catch(function (err) { console.warn("[binwin] auto-reply failed:", err); });
      })
      .then(function () {
        try { localStorage.setItem("bw_partner_last", String(Date.now())); } catch (_) {}
        form.reset();
        notify("Thanks! Your request has been sent. Check your email for a confirmation.", true);
      })
      .catch(function (err) {
        console.error("[binwin] EmailJS error:", err);
        notify("Sorry, something went wrong. Please email " + FALLBACK_EMAIL + ".", false);
      })
      .finally(function () { setBusy(false); });
  });
})();