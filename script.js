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

  // shown on the back of the card
  quote: "The best way to predict the future is to create it.",
  quoteAuthor: "Peter Drucker",

  photo: "assets/photo.jpg",
  // "auto"   = a PNG with a transparent background stands in front of the grey arch,
  //            a normal photo fills the top of the card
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

/* ---------- flip + tilt toward the cursor ---------- */
const scene = document.getElementById("scene");
const card = document.getElementById("card");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const flip = () => card.classList.toggle("flipped");
card.addEventListener("click", flip);
card.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
});
document.getElementById("flipBtn").addEventListener("click", flip);

document.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || reduceMotion) return;
  const r = scene.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;   // 0..1 over the card
  const y = (e.clientY - r.top) / r.height;
  const inside = x >= -0.15 && x <= 1.15 && y >= -0.1 && y <= 1.1;
  if (!inside) return resetTilt();
  card.classList.add("tilting");
  card.style.setProperty("--ry", `${(x - 0.5) * 22}deg`);
  card.style.setProperty("--rx", `${(0.5 - y) * 16}deg`);
  const gx = card.classList.contains("flipped") ? 100 - x * 100 : x * 100;
  card.style.setProperty("--gx", `${gx}%`);
  card.style.setProperty("--gy", `${y * 100}%`);
});
function resetTilt() {
  card.classList.remove("tilting");
  card.style.setProperty("--rx", "0deg");
  card.style.setProperty("--ry", "0deg");
}
document.addEventListener("pointerleave", resetTilt);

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
