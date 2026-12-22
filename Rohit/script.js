(function () {
  const TARGET_DAY = "23";
  const TARGET_MONTH = "12";
  const TARGET_YEAR = "2017";

  let noAttempts = 0;
  let musicUnlocked = false;
  let audioCtx = null;
  let chimeTimer = null;

  const NO_DODGE_LINES = [
    "Nice try — No isn't allowed 😉",
    "Error 403: 'No' is currently out of stock.",
    "Whoa, that button has commitment issues too.",
    "9 years of memories just vetoed that tap.",
    "Are you sure? The candlelight dinner already has our table.",
    "System override: Only 'Yes' is accepting responses tonight.",
    "Nice reflexes, still not happening—hit Yes ❤️"
  ];

  const NO_CLICK_LINES = [
    "Nice try — No isn't allowed 😉",
    "Nope, that one is strictly decorative.",
    "Nice try—9 years of memories overruled that button.",
    "Okay, fine... I'll just turn this into a Yes for you."
  ];

  function updateMusicButton(playing) {
    const btn = document.getElementById("musicToggle");
    if (!btn) return;
    btn.textContent = playing ? "♫ Music: On" : "♫ Music: Off";
  }

  function startFallbackChime() {
    if (chimeTimer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63];
    let i = 0;

    const playNote = () => {
      if (!audioCtx || audioCtx.state !== "running") return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = notes[i % notes.length];
      i += 1;

      const now = audioCtx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.025, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.3);
    };

    playNote();
    chimeTimer = setInterval(playNote, 1100);
    updateMusicButton(true);
  }

  function stopFallbackChime() {
    if (chimeTimer) {
      clearInterval(chimeTimer);
      chimeTimer = null;
    }
    if (audioCtx && audioCtx.state === "running") {
      audioCtx.suspend();
    }
    updateMusicButton(false);
  }

  function startBackgroundMusic() {
    const audio = document.getElementById("bgMusic");
    if (!audio) {
      startFallbackChime();
      return;
    }

    audio.volume = 0.35;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          musicUnlocked = true;
          updateMusicButton(true);
        })
        .catch(() => {
          startFallbackChime();
        });
    }
  }

  window.toggleMusic = function toggleMusic() {
    const audio = document.getElementById("bgMusic");
    if (audio && !audio.paused) {
      audio.pause();
      musicUnlocked = false;
      updateMusicButton(false);
      return;
    }
    if (chimeTimer) {
      stopFallbackChime();
      return;
    }
    startBackgroundMusic();
  };

  function setupMusicLifecycle() {
    const audio = document.getElementById("bgMusic");
    if (audio) {
      audio.addEventListener("error", () => {
        if (musicUnlocked || chimeTimer) startFallbackChime();
      });
    }

    const unlockOnce = () => {
      if (!musicUnlocked && !chimeTimer) {
        startBackgroundMusic();
      }
    };

    document.addEventListener("pointerdown", unlockOnce, { once: true, passive: true });
    document.addEventListener("keydown", unlockOnce, { once: true });

    window.addEventListener("pagehide", () => {
      if (audio) audio.pause();
      stopFallbackChime();
    });
  }

  function triggerCelebrationBurst() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layer = document.getElementById("burstLayer");
    if (!layer) return;

    const glyphs = ["❤️", "✨", "💖", "🥂", "♥"];
    const count = 26;

    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "burst-particle";
      el.textContent = glyphs[i % glyphs.length];

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const dist = 90 + Math.random() * 190;
      const tx = `${Math.cos(angle) * dist}px`;
      const ty = `${Math.sin(angle) * dist - 40}px`;
      const rot = `${(Math.random() - 0.5) * 140}deg`;

      el.style.left = "50%";
      el.style.top = "52%";
      el.style.setProperty("--tx", tx);
      el.style.setProperty("--ty", ty);
      el.style.setProperty("--rot", rot);

      layer.appendChild(el);
      setTimeout(() => el.remove(), 1500);
    }
  }

  window.nextStep = function nextStep(stepNumber) {
    const steps = document.querySelectorAll(".step");
    steps.forEach((step) => step.classList.remove("active"));

    const target = document.getElementById(`step${stepNumber}`);
    if (target) {
      target.classList.add("active");
      const errorMsg = document.getElementById("errorMsg");
      if (errorMsg) errorMsg.textContent = "";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  window.checkDate = function checkDate() {
    const dd = document.getElementById("dd");
    const mm = document.getElementById("mm");
    const yyyy = document.getElementById("yyyy");
    const errorMsg = document.getElementById("errorMsg");

    if (!dd || !mm || !yyyy || !errorMsg) return;

    const day = dd.value.trim().padStart(2, "0");
    const month = mm.value.trim().padStart(2, "0");
    const year = yyyy.value.trim();

    if (!dd.value.trim() || !mm.value.trim() || !year) {
      errorMsg.textContent = "Please enter DD, MM, and YYYY.";
      return;
    }

    if (day === TARGET_DAY && month === TARGET_MONTH && year === TARGET_YEAR) {
      errorMsg.textContent = "";
      window.nextStep(3);
    } else {
      errorMsg.textContent = "Not quite—try 23 / 12 / 2017.";
    }
  };

  window.acceptDate = function acceptDate() {
    const row = document.getElementById("choiceRow");
    const response = document.getElementById("dateResponse");
    const box = document.getElementById("confirmedBox");
    const timeEl = document.getElementById("confirmedTime");
    const ticket = document.getElementById("dateTicket");

    if (row) row.style.display = "none";
    if (response) response.textContent = "";
    if (ticket) ticket.classList.add("stamped");
    if (timeEl) {
      timeEl.textContent = "Locked in on " + new Date().toLocaleString();
    }
    if (box) box.hidden = false;

    triggerCelebrationBurst();
  };

  window.copyDatePass = function copyDatePass() {
    const text = "Date Pass CONFIRMED ❤️ Candlelight Dinner OR Sunset Beach — 9 Years of Us.";
    const response = document.getElementById("dateResponse");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        if (response) response.textContent = "Copied—paste it in our chat ✨";
      });
    } else if (response) {
      response.textContent = text;
    }
  };

  window.handleNoClick = function handleNoClick() {
    const noBtn = document.getElementById("noBtn");
    const response = document.getElementById("dateResponse");
    noAttempts += 1;

    if (response) {
      const idx = Math.min(noAttempts - 1, NO_CLICK_LINES.length - 1);
      response.textContent = NO_CLICK_LINES[idx];
    }

    if (noBtn && noAttempts >= 3) {
      noBtn.textContent = "Still Yes 😉";
      noBtn.onclick = window.acceptDate;
      noBtn.style.transform = "translate(0, 0)";
      noBtn.classList.remove("btn-no");
      noBtn.classList.add("btn-yes");
    }
  };

  window.openMemory = function openMemory(src, caption) {
    const box = document.getElementById("lightbox");
    const img = document.getElementById("lightboxImg");
    const text = document.getElementById("lightboxCaption");
    if (!box || !img) return;
    img.src = src;
    if (text) text.textContent = caption || "";
    box.classList.add("open");
  };

  window.closeMemory = function closeMemory() {
    const box = document.getElementById("lightbox");
    if (box) box.classList.remove("open");
  };

  function dodgeNoButton(e) {
    const noBtn = document.getElementById("noBtn");
    const row = document.getElementById("choiceRow");
    if (!noBtn || !row || noBtn.textContent.includes("Still Yes")) return;

    if (e && e.type === "touchstart") {
      e.preventDefault();
    }

    noAttempts += 1;
    const maxX = Math.max(40, row.clientWidth - noBtn.offsetWidth);
    const directions = [
      [-maxX * 0.65, -48],
      [0, -56],
      [-maxX * 0.4, 46],
      [-maxX * 0.85, -12],
      [-maxX * 0.25, -52]
    ];
    const [dx, dy] = directions[noAttempts % directions.length];
    noBtn.style.transform = `translate(${dx}px, ${dy}px)`;

    const response = document.getElementById("dateResponse");
    if (response) {
      const idx = Math.min(noAttempts - 1, NO_DODGE_LINES.length - 1);
      response.textContent = NO_DODGE_LINES[idx];
    }

    if (noBtn && noAttempts >= 7) {
      noBtn.textContent = "Still Yes 😉";
      noBtn.onclick = window.acceptDate;
      noBtn.style.transform = "translate(0, 0)";
      noBtn.classList.remove("btn-no");
      noBtn.classList.add("btn-yes");
    }
  }

  function setupNoButtonTwist() {
    const noBtn = document.getElementById("noBtn");
    if (!noBtn) return;
    noBtn.addEventListener("mouseenter", dodgeNoButton);
    noBtn.addEventListener("touchstart", dodgeNoButton, { passive: false });
  }

  function setupDateInputs() {
    const dd = document.getElementById("dd");
    const mm = document.getElementById("mm");
    const yyyy = document.getElementById("yyyy");

    if (dd && mm) {
      dd.addEventListener("input", () => {
        dd.value = dd.value.replace(/\D/g, "");
        if (dd.value.length === 2) mm.focus();
      });
    }

    if (mm && yyyy) {
      mm.addEventListener("input", () => {
        mm.value = mm.value.replace(/\D/g, "");
        if (mm.value.length === 2) yyyy.focus();
      });
    }

    if (yyyy) {
      yyyy.addEventListener("input", () => {
        yyyy.value = yyyy.value.replace(/\D/g, "");
      });
      yyyy.addEventListener("keydown", (e) => {
        if (e.key === "Enter") window.checkDate();
      });
    }
  }

  function spawnHearts() {
    const container = document.getElementById("hearts");
    if (!container) return;

    const symbols = ["♥", "♡", "❤"];
    for (let i = 0; i < 18; i++) {
      const heart = document.createElement("span");
      heart.className = "floating-heart";
      heart.textContent = symbols[i % symbols.length];
      heart.style.left = `${Math.random() * 100}%`;
      heart.style.fontSize = `${14 + Math.random() * 18}px`;
      heart.style.animationDuration = `${7 + Math.random() * 8}s`;
      heart.style.animationDelay = `${Math.random() * 6}s`;
      container.appendChild(heart);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupMusicLifecycle();
    setupDateInputs();
    spawnHearts();
    setupNoButtonTwist();
  });
})();
