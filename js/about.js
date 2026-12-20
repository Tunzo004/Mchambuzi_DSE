// The static site can validate the contact form but has no server to deliver messages.
(() => {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const status = document.getElementById("contact-status");
  const fields = [
    { input: document.getElementById("contact-name"), error: document.getElementById("contact-name-error"), validate: (value) => value.length >= 2 ? "" : "Jina liwe na angalau herufi 2." },
    { input: document.getElementById("contact-email"), error: document.getElementById("contact-email-error"), validate: (value, input) => input.validity.valid ? "" : "Ingiza anwani sahihi ya barua pepe." },
    { input: document.getElementById("contact-message"), error: document.getElementById("contact-message-error"), validate: (value) => value.length >= 10 ? "" : "Ujumbe uwe na angalau herufi 10." }
  ];

  function validate(item) {
    const value = item.input.value.trim();
    const message = value ? item.validate(value, item.input) : "Sehemu hii inahitajika.";
    item.input.setAttribute("aria-invalid", message ? "true" : "false");
    item.error.textContent = message;
    if (message) item.input.setAttribute("aria-describedby", item.error.id);
    else item.input.removeAttribute("aria-describedby");
    return !message;
  }

  fields.forEach((item) => {
    item.input.addEventListener("input", () => {
      if (item.input.getAttribute("aria-invalid") === "true") validate(item);
      status.textContent = "";
    });
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const valid = fields.map(validate).every(Boolean);
    if (!valid) {
      status.textContent = "Tafadhali rekebisha sehemu zilizo na hitilafu.";
      fields.find((item) => item.input.getAttribute("aria-invalid") === "true")?.input.focus();
      return;
    }
    status.textContent = "Fomu imehakikiwa. Huu ni mfano wa tovuti tuli; ujumbe haukutumwa.";
  });
})();
