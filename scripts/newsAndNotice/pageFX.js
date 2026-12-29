/* pageFX.js - small shared interaction layer for the Notice / News pages.
   Scroll reveal, pointer tilt (with glare), hero parallax, count-up numbers.
   Mark elements in HTML or JS:
     data-reveal            fade/slide in when scrolled into view
     data-tilt              3D tilt toward the pointer (cards, panels)
     data-par="0.2"         parallax speed (hero art)
     data-count="42"        count up to this number
   New elements added later (lists re-render) are picked up automatically.  */

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

export function initPageFX() {
  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("fx-in");
        io.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
  );

  function arm(root) {
    root
      .querySelectorAll?.("[data-reveal]:not([data-armed])")
      .forEach((el, i) => {
        el.dataset.armed = "1";
        if (reduce) return;
        el.style.setProperty("--fi", String(i % 8));
        el.classList.add("fx-pre");
        io.observe(el);
      });
    root
      .querySelectorAll?.("[data-count]:not([data-counted])")
      .forEach((el) => {
        el.dataset.counted = "1";
        countUp(el);
      });
  }
  arm(document);
  new MutationObserver((muts) => {
    for (const m of muts)
      m.addedNodes.forEach(
        (n) =>
          n.nodeType === 1 &&
          (n.matches?.("[data-reveal]") ||
            n.querySelector?.("[data-reveal],[data-count]")) &&
          arm(n.parentNode || document),
      );
  }).observe(document.body, { childList: true, subtree: true });

  /* ---------- tilt ---------- */
  if (canHover && !reduce) {
    let active = null;
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest?.("[data-tilt]");
      if (active && active !== el) release(active);
      if (!el) {
        active = null;
        return;
      }
      active = el;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const max = Number(el.dataset.tilt) || 6;
      el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
      el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
      el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateZ(0)`;
      el.classList.add("is-tilting");
    });
    document.addEventListener(
      "pointerleave",
      () => active && release(active),
      true,
    );
    function release(el) {
      el.style.transform = "";
      el.classList.remove("is-tilting");
    }
  }

  /* ---------- parallax ---------- */
  const par = [...document.querySelectorAll("[data-par]")];
  if (par.length && !reduce) {
    let q = false;
    const tick = () => {
      q = false;
      const y = window.scrollY;
      par.forEach((el) =>
        el.style.setProperty(
          "--py",
          `${(y * Number(el.dataset.par)).toFixed(1)}px`,
        ),
      );
    };
    addEventListener(
      "scroll",
      () => {
        if (!q) {
          q = true;
          requestAnimationFrame(tick);
        }
      },
      { passive: true },
    );
    tick();
    if (canHover) {
      const hero = document.querySelector("[data-hero]");
      hero?.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty(
          "--hx",
          ((e.clientX - r.left) / r.width - 0.5).toFixed(3),
        );
        hero.style.setProperty(
          "--hy",
          ((e.clientY - r.top) / r.height - 0.5).toFixed(3),
        );
      });
    }
  }
}

export function countUp(el, to = Number(el.dataset.count) || 0) {
  if (reduce || to === 0) {
    el.textContent = String(to);
    return;
  }
  const t0 = performance.now(),
    dur = 900;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
