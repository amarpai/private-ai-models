// Ring, the mascot: an open C, closed by a green piece.
// Drawn into every <span class="mascot" data-pose="...">; motion is in style.css.
(() => {
  const slots = document.querySelectorAll(".mascot");
  if (!slots.length) return;

  const green = "#7ee0a1", deep = "#3f9a63", pale = "#ecebe4", dark = "#141413", soft = "#a3a299";
  const line = (d, colour, width = 6) =>
    `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

  const leftArm = line("M39 82q-12 4-10 18", pale);
  const rightArm = line("M121 84q10 6 20-2", green);

  const held = {
    hello: `${leftArm}<g class="wave">${line("M121 80q14-4 18-26", green)}</g>`,
    puzzled: `${leftArm}${line("M121 84q14 4 6-14", green)}
      <g class="float">${line("M127 22c0-13 19-13 19 0c0 8-9 7-9 15", green, 5.5)}<circle cx="137" cy="48" r="3.6" fill="${green}"/></g>`,
    train: `<g class="lift">${line("M4 20H156", soft, 5)}<path d="M12 4h9v32h-9zM139 4h9v32h-9z" fill="${pale}"/>
      <path d="M2 10h8v20h-8zM150 10h8v20h-8z" fill="${green}"/>
      ${line("M39 82Q25 56 45 20", pale)}${line("M121 82Q135 56 115 20", green)}</g>`,
    search: `${leftArm}<path d="M132 58h20l8 8v30h-28z" fill="${pale}"/>${line("M138 72h14M138 80h16M138 88h10", deep, 3)}
      ${line("M121 84q10 8 12 4", green)}
      <g class="scan"><circle cx="154" cy="72" r="11" fill="${dark}" fill-opacity=".25" stroke="${green}" stroke-width="5"/>${line("M162 81l8 9", green)}</g>`,
    key: `${leftArm}${rightArm}<circle cx="141" cy="50" r="9" fill="none" stroke="${green}" stroke-width="6"/>${line("M141 60V88M141 82h9M141 73h7", green)}`,
    mail: `${leftArm}${rightArm}<rect x="124" y="56" width="38" height="27" rx="3" fill="${pale}"/>${line("M127 60l16 13l16-13", deep, 3.5)}`,
    sleep: `<g class="doze" fill="none" stroke="${soft}" stroke-width="3.5" stroke-linejoin="round"><path d="M117 40h9l-9 10h9M131 22h12l-12 13h12"/></g>`,
    cheer: line("M39 80q-14-4-16-28", pale) + line("M121 80q14-4 16-28", green)
  };

  const eye = (x, size) => `<g class="blink"><g class="look"><circle cx="${x}" cy="69" r="${size}" fill="${pale}"/>
    <circle cx="${x + 2}" cy="66.7" r="2.1" fill="${dark}"/></g></g>`;
  const smile = line("M74 85q6 7 12 0", pale, 3.5);
  const happy = `${line("M62.5 71q6.5-10.4 13 0M84.5 71q6.5-10.4 13 0", pale, 4.5)}<path d="M72 84h16q-1 11-8 11t-8-11" fill="${pale}"/>`;
  const faces = {
    puzzled: eye(69, 6.5) + eye(91, 8) + line("M75 88q5-5 10 0", pale, 3.5),
    train: line("M63.5 63.5l9.5 5.5l-9.5 5.5M96.5 63.5l-9.5 5.5l9.5 5.5", pale, 4) + line("M75 86h10", pale, 3.5),
    sleep: line("M62.5 69q6.5 6.5 13 0M84.5 69q6.5 6.5 13 0", pale, 4) + smile,
    mail: happy,
    cheer: happy
  };

  const draw = (slot, pose = slot.dataset.pose) => {
    const legs = pose === "sleep" ? "" : line("M63 100V127h7", pale, 7) + line("M93 100V127h7", green, 7);
    slot.innerHTML = `<svg viewBox="-8 -4 196 138" focusable="false">${legs}<g${pose === "sleep" ? ' transform="translate(0 22)"' : ' class="float slow"'}>
      <circle cx="80" cy="73" r="30" fill="${dark}"/>
      <path d="M100.5 42.7A36.5 36.5 0 1 0 100.5 103.3" fill="none" stroke="${pale}" stroke-width="14"/>
      <path class="close" d="M106.3 47.5A36.5 36.5 0 0 1 106.3 98.5" fill="none" stroke="${green}" stroke-width="14"/>
      ${faces[pose] || eye(69, 6.5) + eye(91, 6.5) + smile}${held[pose]}</g></svg>`;
  };

  const hop = (slot) => {
    slot.classList.remove("hop");
    void slot.offsetWidth; // restarts the animation
    slot.classList.add("hop");
  };

  for (const slot of slots) {
    draw(slot);
    slot.addEventListener("click", () => hop(slot));
  }

  // Eyes follow the pointer.
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  addEventListener("pointermove", (event) => {
    if (still.matches) return;
    for (const slot of slots) {
      const box = slot.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) continue;
      const dx = event.clientX - box.x - box.width / 2;
      const dy = event.clientY - box.y - box.height / 2;
      const far = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, far / 160) * 2.5 / far;
      slot.style.setProperty("--x", `${(dx * reach).toFixed(1)}px`);
      slot.style.setProperty("--y", `${(dy * reach).toFixed(1)}px`);
    }
  }, { passive: true });

  // Ring cheers when an enquiry has been saved (sent by main.js).
  document.addEventListener("enquiry-saved", () => {
    const slot = document.querySelector(".mascot.on-form");
    draw(slot, "cheer");
    hop(slot);
    setTimeout(() => draw(slot), 5000);
  });
})();
