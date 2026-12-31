/* ==========================================================
 *  Edit this block: everything shown on the card comes from here.
 * ========================================================== */
const CONFIG = {
  name: "Thopaz",
  org: "Crew Pass",             // big gothic title on the back
  role: "Software Engineer Intern",
  idNumber: "ID-2026-0001",
  handle: "rsthopaz",
  email: "you@example.com",
  phone: "+62 812-0000-0000",
  website: "https://github.com/rsthopaz",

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

/* ---------- QR ---------- */
function qrTarget() {
  if (CONFIG.qrUrl) return CONFIG.qrUrl;
  // A file:// path means nothing on another phone, so fall back to the website.
  return location.protocol.startsWith("http") ? location.href.split("#")[0] : CONFIG.website;
}

function renderQR() {
  const qr = qrcode(0, "M");
  qr.addData(qrTarget());
  qr.make();
  const n = qr.getModuleCount();
  const pad = 1;
  let d = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) d += `M${c + pad},${r + pad}h1v1h-1z`;
    }
  }
  const size = n + pad * 2;
  document.getElementById("qr").innerHTML =
    `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">` +
    `<path d="${d}" fill="currentColor"/></svg>`;
  document.getElementById("qr").setAttribute("aria-label", `QR code linking to ${qrTarget()}`);
}
renderQR();

/* ---------- flip + tilt ---------- */
const card = document.getElementById("card");
const scene = document.getElementById("scene");
const flip = () => card.classList.toggle("flipped");

card.addEventListener("click", flip);
document.getElementById("flipBtn").addEventListener("click", flip);

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

scene.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || reduceMotion) return;
  const r = scene.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;  // 0..1
  const y = (e.clientY - r.top) / r.height;
  card.classList.add("tilting");
  card.style.setProperty("--ry", `${(x - 0.5) * 24}deg`);
  card.style.setProperty("--rx", `${(0.5 - y) * 20}deg`);
  const gx = card.classList.contains("flipped") ? 100 - x * 100 : x * 100;
  card.style.setProperty("--gx", `${gx}%`);
  card.style.setProperty("--gy", `${y * 100}%`);
});
scene.addEventListener("pointerleave", () => {
  card.classList.remove("tilting");
  card.style.setProperty("--rx", "0deg");
  card.style.setProperty("--ry", "0deg");
});

// little intro: show the back briefly so people know there are two sides
// (open the page with #back to start on the back side instead)
if (location.hash === "#back") {
  card.style.transition = "none";
  card.classList.add("flipped");
  requestAnimationFrame(() => requestAnimationFrame(() => (card.style.transition = "")));
}
else if (!reduceMotion) {
  setTimeout(() => card.classList.add("flipped"), 1200);
  setTimeout(() => card.classList.remove("flipped"), 2600);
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
