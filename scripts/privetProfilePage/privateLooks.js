// ==========================================
// DGPIRS Hub — Private Profile "looks" (page adapter)
// All the random lists and effects live in the shared engine:
//   scripts/component/themeEngine.js
// This file only tells the engine WHERE things go on this page:
//   - the switch goes into the section navigation
//   - the banner ridges, sun/moon and floating drawings are drawn here
// The matching styling is in style/privateLooks.css.
// Remove this script (and the stylesheet) and the page is exactly as before.
// ==========================================

import {
  createThemeEngine,
  SCENE_PATHS,
  GLYPHS,
  rnd,
  $,
  $$,
} from "../component/themeEngine.js";

const page = $("#privateProfilePage");
const nav = $("#profileNavigation");

if (page && nav) {
  let originals = null;

  createThemeEngine({
    root: page,
    mount: nav,
    storeKey: "dgpirs-looks",
    // elements outside <main> that should wear the colours too
    scopes: ["#composer", "#toastHost", "#toTop", "#lightbox"],

    intro: {
      title: "Welcome back",
      sub: () => {
        const name = $("#profileName");
        return name?.getAttribute("aria-label") || name?.textContent.trim() || "";
      },
    },

    toast: (text) =>
      window.dispatchEvent(new CustomEvent("pp:toast", { detail: text })),

    onApply(look) {
      drawScene(look);
      drawOrb();
      drawFloaters(look);
    },

    onClear() {
      restoreScene();
      $$(".lkOrb, .lkFloat", page).forEach((element) => element.remove());
    },
  });

  // ---- banner ridges: the engine draws them in a 1200 x 120 box ----
  function drawScene(look) {
    const layers = ["csRidgeBack", "csRidgeFront"].map((name) =>
      $(`.${name}`, page),
    );

    if (!originals) {
      originals = layers.map((svg) =>
        svg
          ? {
              viewBox: svg.getAttribute("viewBox"),
              d: $("path", svg).getAttribute("d"),
            }
          : null,
      );
    }

    const [back, front] = SCENE_PATHS[look.scene]();

    layers.forEach((svg, index) => {
      if (!svg) return;
      svg.setAttribute("viewBox", "0 0 1200 120");
      $("path", svg).setAttribute("d", index ? front : back);
    });
  }

  function restoreScene() {
    if (!originals) return;

    ["csRidgeBack", "csRidgeFront"].forEach((name, index) => {
      const svg = $(`.${name}`, page);
      const saved = originals[index];
      if (!svg || !saved) return;

      svg.setAttribute("viewBox", saved.viewBox);
      $("path", svg).setAttribute("d", saved.d);
    });
  }

  // ---- sun / moon / planet in the banner sky ----
  function drawOrb() {
    const scene = $(".coverScene", page);
    if (!scene) return;

    const orb = document.createElement("span");
    orb.className = "lkOrb";
    orb.style.left = `${rnd(55, 88).toFixed(0)}%`;
    orb.style.top = `${rnd(12, 36).toFixed(0)}%`;
    scene.append(orb);
  }

  // ---- little drawings floating around the profile photo ----
  function drawFloaters(look) {
    const wrap = $(".profileAvatarWrapper", page);
    if (!wrap) return;

    const holder = document.createElement("div");
    holder.className = "lkFloat";
    holder.setAttribute("aria-hidden", "true");

    const count = look.motion === "rise" ? 9 : look.motion === "orbit" ? 7 : 10;

    for (let i = 0; i < count; i++) {
      const item = document.createElement("span");
      item.className = "lf";
      item.style.setProperty("--a", `${((i / count) * 360 + rnd(-8, 8)).toFixed(0)}deg`);
      item.style.setProperty("--x", rnd(0, 1).toFixed(2));
      item.style.setProperty("--dl", `${(-rnd(0, 6)).toFixed(2)}s`);
      item.style.setProperty("--du", `${rnd(3.5, 7).toFixed(2)}s`);
      item.style.setProperty("--sz", rnd(0.75, 1.35).toFixed(2));
      item.dataset.alt = i % 2;

      const key = i % 2 ? look.glyph2 : look.glyph;
      item.innerHTML = `<svg viewBox="0 0 24 24"><path d="${GLYPHS[key]}"/></svg>`;
      holder.append(item);
    }

    wrap.append(holder);
  }
}
