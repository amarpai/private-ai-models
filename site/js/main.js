(() => {
  const config = window.SITE_CONFIG || {};
  const email = config.contactEmail || "";

  for (const slot of document.querySelectorAll("[data-email]")) {
    if (!email) continue;
    const link = document.createElement("a");
    link.href = `mailto:${email}`;
    link.textContent = email;
    slot.replaceChildren(link);
    slot.hidden = false;
  }

  // Dots travelling along the hero arrows.
  const flows = document.querySelectorAll(".flow");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const arrow = "─────▸";
  let tick = 0;
  if (flows.length) {
    setInterval(() => {
      if (document.hidden) return;
      tick = (tick + 1) % 8;
      const text = still.matches || tick > 4
        ? arrow
        : arrow.slice(0, tick) + "•" + arrow.slice(tick + 1);
      for (const flow of flows) if (flow.textContent !== text) flow.textContent = text;
    }, 220);
  }

  const form = document.getElementById("enquiry");
  if (!form) return;
  const status = document.getElementById("status");
  const button = form.querySelector("button");
  const fields = ["name", "email", "company", "jobTitle", "task", "message"];

  const say = (text, bad) => {
    status.textContent = text;
    status.className = bad ? "bad" : "ok";
  };

  if (!config.formEndpoint) {
    button.disabled = true;
    say("○ This form isn't connected yet, so it can't send enquiries." +
      (email ? ` Please email ${email}.` : ""), true);
    return;
  }

  const check = (name) => {
    const input = form.elements[name];
    const value = input.value.trim();
    let error = "";
    if (name === "name" && !value) error = "Enter your full name";
    if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Enter a valid work email";
    if (name === "company" && !value) error = "Enter your company";
    if (name === "task" && !value) error = "Choose a task";
    if (name === "message" && value.length < 20) error = "Write at least 20 characters";
    document.getElementById(`${name}-error`).textContent = error ? `✗ ${error}` : "";
    input.setAttribute("aria-invalid", String(Boolean(error)));
    return !error;
  };

  form.addEventListener("input", (event) => {
    if (event.target.getAttribute("aria-invalid") === "true") check(event.target.name);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const invalid = fields.filter((name) => !check(name));
    if (invalid.length) {
      say("✗ Please check the marked fields.", true);
      form.elements[invalid[0]].focus();
      return;
    }
    button.disabled = true;
    say("● Sending…");
    try {
      const response = await fetch(config.formEndpoint, {
        method: "POST",
        body: new URLSearchParams(new FormData(form))
      });
      const result = await response.json();
      if (!result.ok) throw new Error("not saved");
      form.reset();
      say("✓ Enquiry received. Thank you, we'll reply by email.");
    } catch {
      say("✗ We couldn't confirm your enquiry was saved. Your text is still here, so please try again" +
        (email ? ` or email ${email}.` : " later."), true);
    }
    button.disabled = false;
    status.focus();
  });
})();
