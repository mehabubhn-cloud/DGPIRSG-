/**
 * DGPIRS Hub — Hero Carousel Module
 * Handles auto-play, navigation arrows, dot indicators, pause on hover, and mobile swipes.
 */

export function initHeroCarousel() {
  const carousel = document.getElementById("heroCarousel");
  const slides = carousel?.querySelectorAll(".hero-slide");
  const indicators = carousel?.querySelectorAll(".hero-indicators button");
  const prevBtn = document.getElementById("heroPrevious");
  const nextBtn = document.getElementById("heroNext");

  // Guard clause: ensure elements exist
  if (!carousel || !slides || slides.length === 0) return;

  let currentIndex = 0;
  let autoPlayTimer = null;
  const AUTOPLAY_DELAY = 5500; // Time in milliseconds (5.5 seconds)

  // Find initial active index from HTML if set
  slides.forEach((slide, index) => {
    if (slide.classList.contains("active")) {
      currentIndex = index;
    }
  });

  /**
   * Switches to a specific slide index
   * @param {number} newIndex
   */
  function goToSlide(newIndex) {
    // Loop around if out of bounds
    if (newIndex >= slides.length) {
      currentIndex = 0;
    } else if (newIndex < 0) {
      currentIndex = slides.length - 1;
    } else {
      currentIndex = newIndex;
    }

    // 1. Update slides
    slides.forEach((slide, idx) => {
      const isActive = idx === currentIndex;
      slide.classList.toggle("active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    // 2. Update dot indicators
    if (indicators && indicators.length > 0) {
      indicators.forEach((dot, idx) => {
        const isActive = idx === currentIndex;
        dot.classList.toggle("active", isActive);
        dot.setAttribute("aria-pressed", String(isActive));
      });
    }

    // 3. Reset the timer so it doesn't immediately flip after manual click
    resetAutoplay();
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  // --- Auto-play Timer Controls ---
  function startAutoplay() {
    stopAutoplay();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    autoPlayTimer = setInterval(nextSlide, AUTOPLAY_DELAY);
  }

  function stopAutoplay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function resetAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  // --- Event Listeners: Next / Previous Buttons ---
  nextBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    nextSlide();
  });

  prevBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    prevSlide();
  });

  // --- Event Listeners: Dot Indicators ---
  indicators?.forEach((dot, index) => {
    dot.addEventListener("click", (e) => {
      e.preventDefault();
      goToSlide(index);
    });
  });

  // --- Pause auto-play when user hovers or focuses on the carousel ---
  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);
  carousel.addEventListener("focusin", stopAutoplay);
  carousel.addEventListener("focusout", startAutoplay);

  // --- Keyboard Navigation (Left / Right arrow keys) ---
  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      nextSlide();
    } else if (e.key === "ArrowLeft") {
      prevSlide();
    }
  });

  // --- Mobile Touch Swipe Support ---
  let touchStartX = 0;
  let touchEndX = 0;

  carousel.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
      stopAutoplay();
    },
    { passive: true },
  );

  carousel.addEventListener(
    "touchend",
    (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
      startAutoplay();
    },
    { passive: true },
  );

  function handleSwipe() {
    const swipeThreshold = 50; // Minimum distance in px to qualify as a swipe
    if (touchStartX - touchEndX > swipeThreshold) {
      nextSlide(); // Swiped left
    } else if (touchEndX - touchStartX > swipeThreshold) {
      prevSlide(); // Swiped right
    }
  }

  // Initialize first slide and start auto-play
  goToSlide(currentIndex);
  startAutoplay();
}
