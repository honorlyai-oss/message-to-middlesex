// Teacher Appreciation Week interactive behavior.
// EDITABLE AREAS: Most wording is in index.html. Colors are in style.css :root.

const canvas = document.getElementById("confettiCanvas");
const ctx = canvas.getContext("2d");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let confettiPieces = [];
let animationFrame = null;

const colors = ["#f6c85f", "#7dd3fc", "#b99cff", "#ff7d73", "#2fd3a6", "#ffffff"];

function resizeCanvas() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function createConfetti(amount = 160) {
  if (prefersReducedMotion) return;

  const originX = window.innerWidth / 2;
  const originY = window.innerHeight * 0.2;

  for (let i = 0; i < amount; i += 1) {
    confettiPieces.push({
      x: originX + (Math.random() - 0.5) * 260,
      y: originY + (Math.random() - 0.5) * 80,
      width: 7 + Math.random() * 8,
      height: 8 + Math.random() * 12,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedX: (Math.random() - 0.5) * 10,
      speedY: Math.random() * -8 - 4,
      gravity: 0.22 + Math.random() * 0.08,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.24,
      life: 150 + Math.random() * 60,
    });
  }

  if (!animationFrame) {
    animateConfetti();
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  confettiPieces = confettiPieces.filter((piece) => piece.life > 0 && piece.y < window.innerHeight + 40);

  confettiPieces.forEach((piece) => {
    piece.x += piece.speedX;
    piece.y += piece.speedY;
    piece.speedY += piece.gravity;
    piece.rotation += piece.rotationSpeed;
    piece.life -= 1;

    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rotation);
    ctx.fillStyle = piece.color;
    ctx.globalAlpha = Math.max(piece.life / 160, 0);
    ctx.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
    ctx.restore();
  });

  if (confettiPieces.length > 0) {
    animationFrame = requestAnimationFrame(animateConfetti);
  } else {
    animationFrame = null;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function revealOnScroll() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  document.querySelectorAll(".reveal").forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index * 45, 260)}ms`;
    observer.observe(element);
  });
}

function animateCounters() {
  const counters = document.querySelectorAll("[data-count]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const counter = entry.target;
        const target = counter.dataset.count;

        if (target === "countless") {
          counter.textContent = "Countless";
          observer.unobserve(counter);
          return;
        }

        const end = Number(target);
        const duration = 1400;
        const startTime = performance.now();

        function tick(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const value = Math.floor(eased * end);
          counter.textContent = end >= 1000 ? `${value.toLocaleString()}+` : value;

          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            counter.textContent = end >= 1000 ? `${end.toLocaleString()}+` : end;
          }
        }

        requestAnimationFrame(tick);
        observer.unobserve(counter);
      });
    },
    { threshold: 0.8 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function setupSmoothButtons() {
  document.querySelectorAll("[data-scroll-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.querySelector(button.dataset.scrollTarget);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      createConfetti(190);
    });
  });

  document.getElementById("celebrateAgain").addEventListener("click", (event) => {
    createConfetti(240);
    const panel = event.currentTarget.closest(".celebration-panel");
    panel.classList.remove("pop");
    void panel.offsetWidth;
    panel.classList.add("pop");
  });
}

function setupNoteWall() {
  const openButton = document.getElementById("openNoteForm");
  const form = document.getElementById("noteForm");
  const input = document.getElementById("noteInput");
  const notesGrid = document.getElementById("notesGrid");

  openButton.addEventListener("click", () => {
    form.classList.toggle("active");
    if (form.classList.contains("active")) input.focus();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) return;

    const note = document.createElement("article");
    note.className = "note reveal visible";
    note.textContent = message;
    notesGrid.prepend(note);
    input.value = "";
    createConfetti(70);
  });
}

function setupHeaderState() {
  const header = document.querySelector(".site-header");
  window.addEventListener("scroll", () => {
    header.style.background = window.scrollY > 40 ? "rgba(255, 255, 255, 0.86)" : "rgba(255, 255, 255, 0.7)";
  });
}

window.addEventListener("resize", resizeCanvas);

window.addEventListener("load", () => {
  resizeCanvas();
  revealOnScroll();
  animateCounters();
  setupSmoothButtons();
  setupNoteWall();
  setupHeaderState();

  setTimeout(() => {
    document.body.classList.add("loaded");
    createConfetti(170);
  }, 650);
});
