/* ==========================================================
 *  Edit this block: everything shown on the card comes from here.
 * ========================================================== */
const CONFIG = {
  name: "Thopaz",
  org: "Crew Pass",
  role: "Software Engineer Intern",
  idNumber: "000001",
  handle: "rsthopaz",
  email: "you@example.com",
  phone: "+62 812-0000-0000",
  website: "https://github.com/rsthopaz",

  photo: "assets/photo.jpg",
  // "auto"   = a PNG with a transparent background stands in front of the grey arch,
  //            a normal photo fills the arch
  // "cutout" / "full" = force one of the two
  photoMode: "auto",

  // What the QR opens. Leave empty to use this page's own URL
  // (so scanning the card opens the digital version of it).
  qrUrl: "",
};

/* ---------- fill text fields ---------- */
const display = { ...CONFIG, handle: "@" + CONFIG.handle };
document.querySelectorAll("[data-field]").forEach((el) => {
  el.textContent = display[el.dataset.field] ?? "";
});
document.title = `${CONFIG.name} · ID Card`;

/* ---------- photo: cutout or full? ---------- */
const front = document.getElementById("front");
const photo = document.getElementById("photo");

function hasTransparentEdges(img) {
  try {
    const s = 48;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, s, s);
    const px = ctx.getImageData(0, 0, s, s).data;
    let clear = 0, total = 0;
    for (let i = 0; i < s; i++) {
      // sample the top row and both side columns
      for (const [x, y] of [[i, 0], [0, i], [s - 1, i]]) {
        total++;
        if (px[(y * s + x) * 4 + 3] < 200) clear++;
      }
    }
    return clear / total > 0.3;
  } catch {
    return /\.png$/i.test(img.src); // canvas blocked (file://): guess from the file type
  }
}

photo.addEventListener("load", () => {
  const mode = CONFIG.photoMode === "auto"
    ? (hasTransparentEdges(photo) ? "cutout" : "full")
    : CONFIG.photoMode;
  front.classList.add(mode);
}, { once: true });
photo.src = CONFIG.photo;

/* ---------- QR ---------- */
function qrTarget() {
  if (CONFIG.qrUrl) return CONFIG.qrUrl;
  // A file:// path means nothing on another phone, so fall back to the website.
  return location.protocol.startsWith("http") ? location.href.split("#")[0] : CONFIG.website;
}

(function renderQR() {
  const qr = qrcode(0, "M");
  qr.addData(qrTarget());
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (qr.isDark(r, c)) d += `M${c},${r}h1v1h-1z`;
  const el = document.getElementById("qr");
  el.innerHTML = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}" fill="currentColor"/></svg>`;
  el.setAttribute("aria-label", `QR code linking to ${qrTarget()}`);
})();

/* ---------- swinging lanyard (a damped pendulum) ---------- */
const lanyard = document.getElementById("lanyard");
const wrap = document.querySelector(".card-wrap");
const card = document.getElementById("card");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

let angle = reduceMotion ? 0 : 9;   // degrees; starts swinging on load
let velocity = 0;                   // degrees / second
const STIFFNESS = 22;
const DAMPING = 1.9;
let dragging = false;

function step(dt) {
  if (!dragging) {
    velocity += (-STIFFNESS * angle - DAMPING * velocity) * dt;
    angle += velocity * dt;
  }
  lanyard.style.setProperty("--swing", `${angle.toFixed(3)}deg`);
  // the card turns a little on its clip while swinging, and the light slides across it
  wrap.style.setProperty("--twist", `${(velocity * -0.12).toFixed(3)}deg`);
  card.style.setProperty("--sheen", `${50 + angle * 5}%`);
}

let last = performance.now();
(function loop(now) {
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  step(dt);
  requestAnimationFrame(loop);
})(last);

const push = (v) => { if (!reduceMotion) velocity += v; };

/* ---------- flip ---------- */
function flip() {
  card.classList.toggle("flipped");
  push(card.classList.contains("flipped") ? 55 : -55);
}
document.getElementById("flipBtn").addEventListener("click", flip);

// drag to swing; a click (no real movement) flips
let startX = 0, startAngle = 0, lastX = 0, lastT = 0, moved = false;
const pivotDistance = () => card.getBoundingClientRect().top - lanyard.getBoundingClientRect().top + 200;

card.addEventListener("pointerdown", (e) => {
  dragging = true;
  moved = false;
  startX = lastX = e.clientX;
  lastT = performance.now();
  startAngle = angle;
  card.setPointerCapture(e.pointerId);
});
card.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - startX;
  if (Math.abs(dx) > 5) moved = true;
  if (!moved) return;
  const target = startAngle + (Math.atan2(dx, pivotDistance()) * 180) / Math.PI;
  angle = Math.max(-35, Math.min(35, target));
  const now = performance.now();
  const t = Math.max(now - lastT, 1) / 1000;
  velocity = ((Math.atan2(e.clientX - lastX, pivotDistance()) * 180) / Math.PI) / t;
  lastX = e.clientX;
  lastT = now;
});
const release = () => { dragging = false; };
card.addEventListener("pointerup", release);
card.addEventListener("pointercancel", release);
card.addEventListener("click", (e) => {
  if (moved) { e.preventDefault(); moved = false; return; }
  flip();
});

// open with #back to start on the back side
if (location.hash === "#back") {
  card.style.transition = "none";
  card.classList.add("flipped");
  requestAnimationFrame(() => requestAnimationFrame(() => (card.style.transition = "")));
}

/* ---------- save contact (.vcf) ---------- */
document.getElementById("vcardBtn").addEventListener("click", () => {
  const vcf = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${CONFIG.name}`,
    `ORG:${CONFIG.org}`,
    `TITLE:${CONFIG.role}`,
    `EMAIL:${CONFIG.email}`,
    `TEL:${CONFIG.phone}`,
    `URL:${CONFIG.website}`,
    "END:VCARD",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([vcf], { type: "text/vcard" }));
  a.download = `${CONFIG.name.replace(/\s+/g, "_")}.vcf`;
  a.click();
  URL.revokeObjectURL(a.href);
});
