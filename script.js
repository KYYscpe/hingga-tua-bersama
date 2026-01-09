const $ = (q) => document.querySelector(q);

const canvas = $("#petals");
const ctx = canvas.getContext("2d", { alpha: true });

const bgm = $("#bgm");
const overlay = $("#tapToStart");
const startBtn = $("#startBtn");
const muteBtn = $("#muteBtn");
const audioToggle = $("#audioToggle");
const audioText = $("#audioText");

const lightbox = $("#lightbox");
const lbImg = $("#lbImg");
const lbClose = $("#lbClose");

const openBook = $("#openBook");
const closeBook = $("#closeBook");
const book = $("#book");

$("#year").textContent = new Date().getFullYear();

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

/* ========= Petal particles ========= */
const petals = [];
const PETAL_COUNT = 38;

function rand(min, max) { return Math.random() * (max - min) + min; }

function spawnPetal(extraBurst = false) {
  const w = window.innerWidth;
  const h = window.innerHeight;

  const p = {
    x: rand(0, w),
    y: extraBurst ? rand(-80, h * 0.2) : rand(-h, -40),
    r: rand(6, 14),
    vy: rand(0.6, 1.6),
    vx: rand(-0.35, 0.35),
    rot: rand(0, Math.PI * 2),
    vr: rand(-0.02, 0.02),
    wobble: rand(0, Math.PI * 2),
    wobbleSpeed: rand(0.008, 0.02),
    alpha: rand(0.35, 0.75),
    tint: Math.random() < 0.5 ? 1 : 2,
  };
  petals.push(p);
}

for (let i = 0; i < PETAL_COUNT; i++) spawnPetal();

function drawPetal(p) {
  const t1 = "rgba(255, 122, 182, ";
  const t2 = "rgba(122, 216, 255, ";
  const fill = (p.tint === 1 ? t1 : t2) + p.alpha + ")";

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);

  // petal shape
  ctx.beginPath();
  ctx.moveTo(0, -p.r);
  ctx.bezierCurveTo(p.r * 0.85, -p.r * 0.7, p.r * 0.9, p.r * 0.55, 0, p.r);
  ctx.bezierCurveTo(-p.r * 0.9, p.r * 0.55, -p.r * 0.85, -p.r * 0.7, 0, -p.r);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();

  // highlight line
  ctx.strokeStyle = "rgba(255,255,255,.16)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

function tick() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  ctx.clearRect(0, 0, w, h);

  for (const p of petals) {
    p.wobble += p.wobbleSpeed;
    p.x += p.vx + Math.sin(p.wobble) * 0.35;
    p.y += p.vy;
    p.rot += p.vr;

    drawPetal(p);

    if (p.y > h + 40) {
      p.x = rand(0, w);
      p.y = rand(-120, -40);
      p.vy = rand(0.6, 1.6);
      p.vx = rand(-0.35, 0.35);
      p.r = rand(6, 14);
      p.alpha = rand(0.35, 0.75);
      p.tint = Math.random() < 0.5 ? 1 : 2;
    }
  }

  requestAnimationFrame(tick);
}
tick();

/* ========= Autoplay audio (dengan fallback overlay) ========= */
let userMuted = false;

function setAudioUI() {
  if (bgm.muted || bgm.paused) {
    audioText.textContent = "Off";
  } else {
    audioText.textContent = "On";
  }
}

async function tryAutoplay() {
  try {
    bgm.volume = 0.85;
    bgm.muted = false;
    await bgm.play();
    overlay.classList.add("hidden");
    setAudioUI();
  } catch {
    // Browser biasanya blokir autoplay tanpa interaksi
    overlay.classList.remove("hidden");
    setAudioUI();
  }
}

startBtn.addEventListener("click", async () => {
  userMuted = false;
  bgm.muted = false;
  try {
    await bgm.play();
  } catch {}
  overlay.classList.add("hidden");
  setAudioUI();
});

muteBtn.addEventListener("click", () => {
  userMuted = true;
  bgm.muted = true;
  bgm.pause();
  overlay.classList.add("hidden");
  setAudioUI();
});

audioToggle.addEventListener("click", async () => {
  if (!bgm.paused && !bgm.muted) {
    bgm.pause();
    setAudioUI();
    return;
  }
  if (userMuted) {
    bgm.muted = false;
    userMuted = false;
  }
  try {
    await bgm.play();
  } catch {
    overlay.classList.remove("hidden");
  }
  setAudioUI();
});

// Coba autoplay saat load
window.addEventListener("load", () => {
  tryAutoplay();
});

/* ========= Lightbox gallery ========= */
document.querySelectorAll(".polaroid").forEach((btn) => {
  btn.addEventListener("click", () => {
    const src = btn.getAttribute("data-img");
    lbImg.src = src;
    lightbox.classList.remove("hidden");
  });
});

function closeLB() {
  lightbox.classList.add("hidden");
  lbImg.src = "";
}
lbClose.addEventListener("click", closeLB);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLB();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLB();
});

/* ========= Book open/close ========= */
function scrollToBook() {
  book.scrollIntoView({ behavior: "smooth", block: "center" });
}

openBook.addEventListener("click", () => {
  book.classList.add("opened");
  scrollToBook();
});

closeBook.addEventListener("click", () => {
  book.classList.remove("opened");
  scrollToBook();
});

/* Animate pages when opened */
const style = document.createElement("style");
style.textContent = `
  .book .book-pages{ max-height: 0; overflow: hidden; transition: max-height .7s ease; }
  .book.opened .book-pages{ max-height: 1200px; }
`;
document.head.appendChild(style);

/* ========= Extra burst ========= */
$("#burst").addEventListener("click", () => {
  for (let i = 0; i < 18; i++) spawnPetal(true);
});
