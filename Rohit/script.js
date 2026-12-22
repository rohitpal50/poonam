(function () {
  const TARGET_DAY = "23";
  const TARGET_MONTH = "12";
  const TARGET_YEAR = "2017";

  window.nextStep = function nextStep(stepNumber) {
    const steps = document.querySelectorAll(".step");
    steps.forEach((step) => step.classList.remove("active"));

    const target = document.getElementById(`step${stepNumber}`);
    if (target) {
      target.classList.add("active");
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

    if (!day || !month || !year) {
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
  });
})();