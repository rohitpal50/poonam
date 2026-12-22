(function () {
  const TARGET_DAY = "23";
  const TARGET_MONTH = "12";
  const TARGET_YEAR = "2017";

  let noAttempts = 0;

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
    if (row) row.style.display = "none";
    if (response) {
      response.textContent = "Date locked in ✨ Check your texts—I'm picking you up.";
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
    setupDateInputs();
    spawnHearts();
    setupNoButtonTwist();
  });
})();
