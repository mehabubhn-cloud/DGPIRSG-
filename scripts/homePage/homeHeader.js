export function initSubunitScrollMenu() {
  const subunitNav = document.getElementById("subunitNavigation");
  const menuBtn = document.getElementById("subunitHamburgerBtn");
  const dropdown = document.getElementById("subunitQuickDropdown");
  const quickThemeBtn = document.getElementById("quickThemeBtn");
  const searchToggle = document.getElementById("quickSearchToggle");
  const searchBox = document.getElementById("quickSearchBox");
  const searchInput = document.getElementById("quickSearchInput");
  const headerThemeToggle = document.getElementById("theme-toggle");

  if (!subunitNav || !menuBtn || !dropdown) return;

  // 1. Reveal 3-line button after scrolling past header (> 80px)
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 80) {
        subunitNav.classList.add("is-scrolled");
      } else {
        subunitNav.classList.remove("is-scrolled");
        closeQuickMenu();
      }
    },
    { passive: true },
  );

  // 2. Open / Close Quick Menu
  function closeQuickMenu() {
    dropdown.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    if (searchBox) searchBox.hidden = true;
    searchToggle?.classList.remove("active");
  }

  function toggleQuickMenu() {
    const isHidden = dropdown.hidden;
    dropdown.hidden = !isHidden;
    menuBtn.setAttribute("aria-expanded", String(isHidden));
    syncQuickThemeIcon();
  }

  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleQuickMenu();
  });

  // 3. Close on outside click or Escape
  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target) && !menuBtn.contains(e.target)) {
      closeQuickMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeQuickMenu();
  });

  // 4. Quick Search toggle inside 3-line menu
  searchToggle?.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = searchBox.hidden;
    searchBox.hidden = !isHidden;
    searchToggle.classList.toggle("active", isHidden);
    if (isHidden) {
      setTimeout(() => searchInput?.focus(), 50);
    }
  });

  // 5. Submit search and trigger existing page search
  searchBox?.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (!query) return;

    // Dispatches your app's existing search event
    document.dispatchEvent(
      new CustomEvent("dgpirs:search", {
        bubbles: true,
        detail: { query },
      }),
    );

    closeQuickMenu();
  });

  // 6. Smooth Scroll to #memberDirectory on Home Page
  document
    .querySelectorAll(
      'a[data-page="members"], a[href*="members.html"], a[href="#memberDirectory"]',
    )
    .forEach((link) => {
      link.addEventListener("click", (e) => {
        if (document.body.dataset.page === "home") {
          const memberSection = document.getElementById("memberDirectory");
          if (memberSection) {
            e.preventDefault();
            memberSection.scrollIntoView({ behavior: "smooth" });
            closeQuickMenu();
          }
        }
      });
    });

  // 7. Theme Sync with Header Toggle
  function syncQuickThemeIcon() {
    if (!quickThemeBtn) return;
    const isDark = document.documentElement.dataset.theme === "dark";
    quickThemeBtn.innerHTML = isDark
      ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
           <circle cx="12" cy="12" r="4"></circle>
           <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>
         </svg>`
      : `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
           <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"></path>
         </svg>`;
  }

  quickThemeBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    headerThemeToggle?.click();
    syncQuickThemeIcon();
  });
  // Automatically close the subunit quick dropdown if window shrinks to mobile view
  window.addEventListener("resize", () => {
    if (window.innerWidth <= 960) {
      closeQuickMenu();
    }
  });
}
