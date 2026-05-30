const music = document.getElementById("backgroundMusic");
const musicButton = document.getElementById("musicButton");
const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");
const heartLayer = document.querySelector(".heart-layer");
const letterPaper = document.querySelector(".letter-paper");
const photoImages = document.querySelectorAll(".photo-card img");

function setMusicState() {
  const isPlaying = music && !music.paused;
  musicButton.classList.toggle("is-playing", isPlaying);
  musicButton.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
  musicButton.querySelector(".music-icon").textContent = isPlaying ? "\u266b" : "\u266a";
}

async function tryAutoplay() {
  if (!music) return;

  try {
    music.volume = 0.48;
    await music.play();
  } catch (error) {
    musicButton.classList.add("needs-tap");
  } finally {
    setMusicState();
  }
}

function hideStartScreen() {
  startScreen?.classList.add("is-hidden");
  window.setTimeout(() => startScreen?.remove(), 600);
}

startButton?.addEventListener("click", async () => {
  if (music) {
    try {
      music.volume = 0.48;
      await music.play();
    } catch (error) {
      // The music button remains available if the browser still blocks playback.
    }
  }

  hideStartScreen();
  setMusicState();
});

musicButton.addEventListener("click", async () => {
  if (music.paused) {
    await music.play();
  } else {
    music.pause();
  }
  setMusicState();
});

photoImages.forEach((image) => {
  const hideMissingPhoto = () => {
    image.style.display = "none";
  };

  image.addEventListener("error", hideMissingPhoto);

  if (image.complete && image.naturalWidth === 0) {
    hideMissingPhoto();
  }
});

let lastHeartTime = 0;

window.addEventListener("pointermove", (event) => {
  const now = Date.now();
  if (now - lastHeartTime < 55) return;
  lastHeartTime = now;

  const heart = document.createElement("span");
  heart.className = "cursor-heart";
  heart.textContent = Math.random() > 0.5 ? "\u2665" : "\u2661";
  heart.style.left = `${event.clientX}px`;
  heart.style.top = `${event.clientY}px`;
  heart.style.fontSize = `${0.85 + Math.random() * 0.75}rem`;
  heart.style.color = Math.random() > 0.45 ? "#e4577c" : "#2f7d4f";
  heartLayer.appendChild(heart);

  window.setTimeout(() => heart.remove(), 950);
});

if (letterPaper) {
  const revealLetter = () => letterPaper.classList.add("is-visible");
  const revealLetterIfInView = () => {
    const rect = letterPaper.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

    if (rect.top < viewportHeight * 0.82 && rect.bottom > viewportHeight * 0.12) {
      revealLetter();
      window.removeEventListener("scroll", revealLetterIfInView);
    }
  };

  if ("IntersectionObserver" in window) {
    const letterObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          revealLetter();
          letterObserver.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    letterObserver.observe(letterPaper);
  } else {
    revealLetter();
  }

  window.addEventListener("scroll", revealLetterIfInView, { passive: true });
  window.setTimeout(revealLetterIfInView, 500);
}

document.addEventListener("visibilitychange", setMusicState);
window.addEventListener("load", () => {
  if (!startScreen) {
    tryAutoplay();
  }
});
