export function renderFooter(target = "#mainFooter") {
  const container = document.querySelector(target);

  if (!container) {
    console.error(`Footer container not found: ${target}`);
    return;
  }

  container.innerHTML = `
    <footer class="site-footer">

      <div class="footer-container">

        <!-- Brand Section -->
        <div class="footer-brand">
          <a href="/" class="footer-logo">
            <span class="brand-icon">D</span>
            <span>DGPIRS</span>
          </a>

          <p>
            Connecting Rover Scouts, celebrating achievements,
            and building a stronger community through service,
            leadership and adventure.
          </p>

          <span class="footer-motto">
            Be Prepared. Be Helpful. Be a Leader.
          </span>
        </div>

        <!-- Quick Links -->
        <div class="footer-column">
          <h3>Explore</h3>
          <a href="/">Home</a>
          <a href="/pages/members.html">Our Members</a>
          <a href="/pages/activities.html">Activities</a>
          <a href="/pages/subunits.html">Subunits</a>
          <a href="/pages/notices.html">Notices</a>
          <a href="/pages/about.html">About Us</a>
        </div>

        <!-- Scout Links -->
        <div class="footer-column">
          <h3>Rover Scouting</h3>
          <a href="/pages/about.html">About Rover Scouting</a>
          <a href="/pages/activities.html">Community Service</a>
          <a href="/pages/activities.html">Leadership & Training</a>
          <a href="/pages/activities.html">Scout Events</a>
          <a href="/pages/about.html">Our Mission</a>
        </div>

        <!-- Contact -->
        <div class="footer-column footer-contact">
          <h3>Get in Touch</h3>

          <p>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"></path>
              <circle cx="12" cy="10" r="2.5"></circle>
            </svg>
            Dhaka Polytechnic Institute, Dhaka, Bangladesh
          </p>

          <a href="mailto:info@dgpirs.example">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2"></rect>
              <path d="m3 7 9 6 9-6"></path>
            </svg>
            Contact the Rover Team
          </a>

          <div class="footer-socials">
            <a href="#" aria-label="Facebook">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 3h-3a5 5 0 0 0-5 5v3H4v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1h3Z"></path>
              </svg>
            </a>

            <a href="#" aria-label="Instagram">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5"></rect>
                <circle cx="12" cy="12" r="4"></circle>
                <circle cx="18" cy="6" r="1"></circle>
              </svg>
            </a>

            <a href="#" aria-label="YouTube">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2" y="5" width="20" height="14" rx="4"></rect>
                <path d="m10 9 5 3-5 3Z"></path>
              </svg>
            </a>
          </div>
        </div>

      </div>

           <!-- Footer Bottom -->
      <div class="footer-bottom">
        <p>
          © ${new Date().getFullYear()} DGPIRS Hub.
          All rights reserved.
        </p>

        <p>
          Built with the spirit of Rover Scouting.
        </p>
      </div>

      <!-- Back to Top Floating Button -->
      <button
        class="back-to-top"
        id="backToTop"
        type="button"
        aria-label="Back to top"
        title="Back to top"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22">
          <path d="m18 15-6-6-6 6"></path>
        </svg>
      </button>

    </footer>
  `;

  // --- Back to Top Functionality ---
  const backToTopBtn = container.querySelector("#backToTop");

  if (backToTopBtn) {
    // 1. Show button when scrolling down past 300px, hide when at the top
    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY > 300) {
          backToTopBtn.classList.add("visible");
        } else {
          backToTopBtn.classList.remove("visible");
        }
      },
      { passive: true },
    );

    // 2. Smoothly scroll to the very top when clicked
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  }
}
