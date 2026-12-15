// State management and LocalStorage persistence
const STORAGE_KEY = "advent_calendar_2026_opened";
let proverbsData = [];
let openedDays = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let reviewMode = false;
let currentModalText = "";

const gridEl = document.getElementById("calendar-grid");
const openedCountEl = document.getElementById("opened-count");
const progressFillEl = document.getElementById("progress-fill");
const modalEl = document.getElementById("surprise-modal");
const modalDayTitleEl = document.getElementById("modal-day-title");
const modalEmojiEl = document.getElementById("modal-emoji");
const modalProverbEl = document.getElementById("modal-proverb");
const modalMeaningEl = document.getElementById("modal-meaning");
const toastEl = document.getElementById("toast-msg");

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2800);
}

function updateProgress() {
  const count = openedDays.length;
  openedCountEl.textContent = count;
  progressFillEl.style.width = `${(count / 25) * 100}%`;
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(openedDays));
  updateProgress();
}

function openSurpriseModal(item) {
  modalDayTitleEl.textContent = `${item.day} de Diciembre`;
  modalEmojiEl.textContent = item.icon;
  modalProverbEl.textContent = item.proverb;
  modalMeaningEl.textContent = item.meaning;
  currentModalText = `${item.proverb} — Calendario de Adviento 2026 (Día ${item.day})`;
  modalEl.classList.add("active");
}

function closeSurpriseModal() {
  modalEl.classList.remove("active");
}

function handleWindowClick(day, cardEl) {
  startBackgroundMusic();
  const item = proverbsData.find(r => r.day === day);
  if (!item) return;

  const alreadyOpened = openedDays.includes(day);

  if (alreadyOpened && !reviewMode) {
    showToast(`🔒 La ventana del día ${day} ya fue abierta. Activa el "Modo Repaso" abajo si quieres volver a leerla.`);
    return;
  }

  if (!alreadyOpened) {
    openedDays.push(day);
    saveProgress();
    cardEl.classList.add("opened");
    if (reviewMode) cardEl.classList.add("review-enabled");
  }

  setTimeout(() => {
    openSurpriseModal(item);
  }, alreadyOpened ? 80 : 380);
}

function renderCalendar() {
  gridEl.innerHTML = "";
  proverbsData.forEach(item => {
    const isOpened = openedDays.includes(item.day);

    const slot = document.createElement("article");
    slot.className = "window-slot";

    const card = document.createElement("div");
    card.className = `window-card${isOpened ? " opened" : ""}${isOpened && reviewMode ? " review-enabled" : ""}`;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `Día ${item.day} de diciembre`);

    card.innerHTML = `
      <div class="window-interior">
        <span class="interior-badge">${item.icon}</span>
        <span class="interior-label">Día ${item.day} descubierto</span>
        <span class="interior-sub">Refrán navideño</span>
      </div>
      <div class="window-door">
        <span class="day-number">${item.day}</span>
        <span class="day-icon">${item.day === 25 ? "🌟" : "❄️"}</span>
      </div>
    `;

    card.addEventListener("click", () => handleWindowClick(item.day, card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleWindowClick(item.day, card);
      }
    });

    slot.appendChild(card);
    gridEl.appendChild(slot);
  });

  updateProgress();
}

// Fetch external JSON data
async function initCalendar() {
  try {
    const response = await fetch("data.json");
    if (!response.ok) throw new Error("Failed to load data.json");
    proverbsData = await response.json();
    renderCalendar();
  } catch (error) {
    console.error("Error loading proverbs:", error);
    showToast("⚠️ Error cargando los datos. Ejecuta el proyecto con un servidor local (Live Server).");
  }
}

// Modal and footer controls
document.getElementById("close-modal-btn").addEventListener("click", closeSurpriseModal);
document.getElementById("accept-modal-btn").addEventListener("click", closeSurpriseModal);
modalEl.addEventListener("click", (e) => {
  if (e.target === modalEl) closeSurpriseModal();
});

document.getElementById("copy-proverb-btn").addEventListener("click", () => {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(currentModalText).then(() => {
      showToast("📋 ¡Refrán copiado al portapapeles!");
    });
  }
});

document.getElementById("toggle-review-btn").addEventListener("click", function () {
  reviewMode = !reviewMode;
  this.textContent = `🔍 Modo Repaso: ${reviewMode ? "Activado" : "Desactivado"}`;
  document.querySelectorAll(".window-card.opened").forEach(card => {
    card.classList.toggle("review-enabled", reviewMode);
  });
  showToast(reviewMode ? "Modo Repaso activado: ya puedes volver a leer los días abiertos." : "Modo Repaso desactivado.");
});

document.getElementById("reset-calendar-btn").addEventListener("click", () => {
  openedDays = [];
  localStorage.removeItem(STORAGE_KEY);
  renderCalendar();
  showToast("🔄 Calendario reiniciado. Todas las ventanas vuelven a estar cerradas.");
});

// Background synthesizer ("Last Christmas" via Web Audio API)
let audioCtx = null;
let musicStarted = false;

const NOTE_FREQS = {
  'D3': 146.83, 'E3': 164.81, 'F#3': 185.00, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94,
  'C#4': 277.18, 'D4': 293.66, 'E4': 329.63, 'F#4': 369.99, 'G4': 392.00, 'A4': 440.00
};

const melodySequence = [
  { note: 'F#4', dur: 0.55, chord: ['D3', 'F#3', 'A3'] },
  { note: 'F#4', dur: 0.35 },
  { note: 'E4',  dur: 0.55 },
  { note: 'A3',  dur: 0.35 },
  { note: 'F#4', dur: 0.35 },
  { note: 'F#4', dur: 0.35 },
  { note: 'G4',  dur: 0.35 },
  { note: 'E4',  dur: 0.85 },
  { note: 'E4',  dur: 0.35, chord: ['B3', 'D4', 'F#4'] },
  { note: 'E4',  dur: 0.35 },
  { note: 'F#4', dur: 0.35 },
  { note: 'G4',  dur: 0.45 },
  { note: 'F#4', dur: 0.35 },
  { note: 'E4',  dur: 0.35 },
  { note: 'D4',  dur: 0.35 },
  { note: 'E4',  dur: 0.45 },
  { note: 'D4',  dur: 0.85 },
  { note: 'D4',  dur: 0.55, chord: ['E3', 'G3', 'B3'] },
  { note: 'C#4', dur: 0.55 },
  { note: 'B3',  dur: 0.35 },
  { note: 'C#4', dur: 0.35 },
  { note: 'D4',  dur: 0.35 },
  { note: 'C#4', dur: 0.35 },
  { note: 'B3',  dur: 0.90 },
  { note: 'A3',  dur: 0.35, chord: ['A3', 'C#4', 'E4'] },
  { note: 'B3',  dur: 0.35 },
  { note: 'C#4', dur: 0.45 },
  { note: 'D4',  dur: 0.45 },
  { note: 'C#4', dur: 0.45 },
  { note: 'B3',  dur: 0.45 },
  { note: 'A3',  dur: 1.15 }
];

function playTone(freq, startTime, duration, volume = 0.06, type = 'triangle') {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function scheduleLoop() {
  if (!audioCtx || audioCtx.state !== 'running') return;
  let cursor = audioCtx.currentTime + 0.05;

  melodySequence.forEach(step => {
    if (step.chord) {
      step.chord.forEach(cNote => {
        playTone(NOTE_FREQS[cNote], cursor, 2.6, 0.022, 'sine');
      });
    }
    if (step.note && NOTE_FREQS[step.note]) {
      playTone(NOTE_FREQS[step.note], cursor, step.dur * 0.95, 0.055, 'triangle');
    }
    cursor += step.dur;
  });

  setTimeout(scheduleLoop, (cursor - audioCtx.currentTime) * 1000);
}

function startBackgroundMusic() {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    if (!musicStarted && audioCtx.state === 'running') {
      musicStarted = true;
      scheduleLoop();
    }
  } catch (e) {
    // Browser requires user gesture before starting audio
  }
}

window.addEventListener("load", startBackgroundMusic);
["click", "touchstart", "keydown"].forEach(evt => {
  document.addEventListener(evt, startBackgroundMusic, { passive: true });
});

// Falling snow particle animation
const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");
let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

const snowflakes = Array.from({ length: 85 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: Math.random() * 3.2 + 1.2,
  speedY: Math.random() * 1.1 + 0.45,
  speedX: (Math.random() - 0.5) * 0.5,
  opacity: Math.random() * 0.65 + 0.25
}));

function animateSnow() {
  ctx.clearRect(0, 0, width, height);
  snowflakes.forEach(flake => {
    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
    ctx.fill();

    flake.y += flake.speedY;
    flake.x += flake.speedX;

    if (flake.y > height) {
      flake.y = -5;
      flake.x = Math.random() * width;
    }
    if (flake.x > width) flake.x = 0;
    if (flake.x < 0) flake.x = width;
  });
  requestAnimationFrame(animateSnow);
}

initCalendar();
animateSnow();