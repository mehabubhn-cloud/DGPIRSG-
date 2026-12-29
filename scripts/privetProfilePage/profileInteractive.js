// ==========================================
// DGPIRS Hub — Private Profile Interactive Extras
// Click-to-copy, image viewer, post composer (preview only), flip pass,
// switchable ring number, avatar spin, rotating composer prompt.
// Load AFTER privetPage.js. Pairs with style/privateProfileFX.css.
// ==========================================

const page = document.querySelector(".privateProfilePage");

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

if (page) {
  setupCopy();
  setupRingToggle();
  setupFlipPass();
  setupAvatarSpin();
  setupLightbox();
  setupComposer();
  setupPromptRotator();

  // The looks engine reports through the same toast
  window.addEventListener("pp:toast", (event) => toast(event.detail));
}

// ==========================================
// 1. TOAST
// ==========================================

function toast(message) {
  const host = $("#toastHost");
  if (!host) return;

  while (host.children.length >= 3) host.firstElementChild.remove();

  const item = document.createElement("div");
  item.className = "toast";
  item.innerHTML =
    '<svg class="icon" aria-hidden="true"><use href="#icon-check"></use></svg>';

  const text = document.createElement("span");
  text.textContent = message;
  item.append(text);
  host.append(item);

  setTimeout(() => {
    item.classList.add("isLeaving");
    setTimeout(() => item.remove(), 400);
  }, 2400);
}

// ==========================================
// 2. CLICK TO COPY
// ==========================================

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    field.style.cssText = "position:fixed;opacity:0";
    document.body.append(field);
    field.select();

    let ok = false;

    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }

    field.remove();
    return ok;
  }
}

function setupCopy() {
  const skip = "#roverStatus, #sidebarStatus, #roverSubunit";
  const empty = new Set(["", "—", "Not provided"]);

  $$(
    ".informationItem strong, .sidebarInfo strong, .roverInfoItem strong",
  ).forEach((element) => {
    if (element.matches(skip) || element.closest(".passBack")) return;
    if (empty.has(element.textContent.trim())) return;

    const label =
      element.parentElement?.querySelector("span")?.textContent.trim() ||
      "value";

    element.dataset.copy = "";
    element.setAttribute("role", "button");
    element.setAttribute("tabindex", "0");
    element.setAttribute("aria-label", `Copy ${label.toLowerCase()}`);
    element.title = "Click to copy";
  });

  const run = async (element) => {
    const value = element.textContent.trim();
    const ok = await copyText(value);
    const label = element.getAttribute("aria-label").replace(/^Copy /, "");

    if (!ok) {
      toast("Could not copy — select the text instead");
      return;
    }

    element.classList.add("isCopied");
    setTimeout(() => element.classList.remove("isCopied"), 1400);
    toast(`Copied ${label}`);
  };

  page.addEventListener("click", (event) => {
    const element = event.target.closest("[data-copy]");
    if (element) run(element);
  });

  page.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    const element = event.target.closest?.("[data-copy]");
    if (!element) return;

    event.preventDefault();
    run(element);
  });
}

// ==========================================
// 3. RING NUMBER: percentage <-> count
// ==========================================

function setupRingToggle() {
  const swap = (ring) => {
    const strong = $("strong[data-alt]", ring);
    if (!strong || "counting" in strong.dataset) return;

    const shown = strong.textContent;
    strong.textContent = strong.dataset.alt;
    strong.dataset.alt = shown;

    strong.classList.remove("isSwapping");
    void strong.offsetWidth; // restart the animation
    strong.classList.add("isSwapping");
  };

  page.addEventListener("click", (event) => {
    const ring = event.target.closest(".progressChartCircle");
    if (ring) swap(ring);
  });

  page.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    const ring = event.target.closest?.(".progressChartCircle");
    if (!ring) return;

    event.preventDefault();
    swap(ring);
  });
}

// ==========================================
// 4. MEMBERSHIP PASS FLIP
// ==========================================

function setupFlipPass() {
  const pass = $("#memberPass");
  if (!pass) return;

  const front = $(".passFront", pass);
  const back = $(".passBack", pass);

  const setFace = (flipped) => {
    pass.classList.toggle("isFlipped", flipped);

    front.toggleAttribute("inert", flipped);
    back.toggleAttribute("inert", !flipped);
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));

    $$(".passFlip", pass).forEach((button) =>
      button.setAttribute("aria-pressed", String(flipped)),
    );
  };

  setFace(false);

  pass.addEventListener("click", (event) => {
    if (!event.target.closest(".passFlip")) return;

    const flipped = !pass.classList.contains("isFlipped");
    setFace(flipped);

    // Keep keyboard focus on the visible flip button
    $(flipped ? ".passBack .passFlip" : ".passFront .passFlip", pass)?.focus({
      preventScroll: true,
    });
  });
}

// ==========================================
// 5. AVATAR SPIN
// ==========================================

function setupAvatarSpin() {
  const wrap = $("#profileAvatarWrap");
  if (!wrap || reduceMotion) return;

  wrap.addEventListener("click", (event) => {
    if (event.target.closest(".editAvatarBtn")) return;

    wrap.classList.remove("isSpinning");
    void wrap.offsetWidth;
    wrap.classList.add("isSpinning");
  });

  wrap.addEventListener("animationend", () =>
    wrap.classList.remove("isSpinning"),
  );
}

// ==========================================
// 6. IMAGE VIEWER (certificates, badges, gallery)
// ==========================================

function setupLightbox() {
  const dialog = $("#lightbox");
  const image = $("#lbImage");
  const caption = $("#lbCaption");
  const count = $("#lbCount");

  if (!dialog || !image) return;

  let items = [];
  let index = 0;

  const sourceOf = (element) => {
    const img = element.matches("img") ? element : $("img", element);

    return {
      src:
        element.dataset?.previewSrc || img?.currentSrc || img?.src || "",
      title: img?.alt || "",
    };
  };

  const show = (next, animate = true) => {
    index = (next + items.length) % items.length;

    const item = items[index];
    image.classList.remove("isZoomed");
    image.src = item.src;
    image.alt = item.title;
    caption.textContent = item.title;
    count.textContent = items.length > 1 ? `${index + 1} / ${items.length}` : "";
    count.hidden = items.length < 2;

    $$("[data-lb=prev], [data-lb=next]", dialog).forEach((button) => {
      button.hidden = items.length < 2;
    });

    if (animate && !reduceMotion) {
      image.classList.remove("isSwitching");
      void image.offsetWidth;
      image.classList.add("isSwitching");
    }
  };

  const open = (list, start) => {
    items = list.map(sourceOf).filter((item) => item.src);
    if (!items.length) return;

    show(start, false);
    dialog.showModal();
  };

  page.addEventListener("click", (event) => {
    const target = event.target;

    // Certificates: the whole card opens the viewer
    const certCard = target.closest("#certificateList .achievementCard");

    if (certCard) {
      const cards = $$("#certificateList .achievementCard");
      open(
        cards.map((card) => $(".certificateImage", card)),
        cards.indexOf(certCard),
      );
      return;
    }

    const badge = target.closest(".achievementImage");

    if (badge) {
      const list = $$(".achievementImage", badge.closest(".achievementGrid"));
      open(list, list.indexOf(badge));
      return;
    }

    const media = target.closest(".mediaItem");

    if (media) {
      const list = $$(".mediaItem", media.closest(".mediaGallery"));
      open(list, list.indexOf(media));
    }
  });

  dialog.addEventListener("click", (event) => {
    const action = event.target.closest("[data-lb]")?.dataset.lb;

    if (action === "close") dialog.close();
    else if (action === "prev") show(index - 1);
    else if (action === "next") show(index + 1);
    else if (event.target === image) image.classList.toggle("isZoomed");
    else if (!event.target.closest("figcaption")) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  dialog.addEventListener("close", () => {
    image.classList.remove("isZoomed");
    image.removeAttribute("src");
  });
}

// ==========================================
// 7. POST COMPOSER (preview only)
// ==========================================

function setupComposer() {
  const dialog = $("#composer");
  const form = $("#composerForm");
  const text = $("#composerText");
  const count = $("#composerCount");
  const post = $("#composerPost");
  const file = $("#composerFile");
  const preview = $("#composerPreview");
  const feed = $("#postFeed");

  if (!dialog || !form || !text) return;

  const MAX = Number(text.getAttribute("maxlength")) || 500;
  let mediaUrl = null;
  let mediaKind = "";

  const clearMedia = () => {
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);

    mediaUrl = null;
    mediaKind = "";
    file.value = "";
    preview.hidden = true;
    preview.replaceChildren();
  };

  const refresh = () => {
    count.textContent = `${text.value.length} / ${MAX}`;
    count.classList.toggle("isNear", text.value.length > MAX * 0.9);
    post.disabled = !text.value.trim() && !mediaUrl;

    text.style.height = "auto";
    text.style.height = `${Math.min(text.scrollHeight, window.innerHeight * 0.4)}px`;
  };

  const open = (pick) => {
    $("#composerAvatar").src = $("#profileAvatar")?.src || "";
    $("#composerName").textContent = $("#profileName")?.textContent.trim() || "";

    dialog.showModal();
    refresh();

    if (pick) {
      file.accept = pick === "video" ? "video/*" : "image/*";
      file.click();
    } else {
      text.focus();
    }
  };

  $("#openPostComposer")?.addEventListener("click", () => open());
  $("#createTextPost")?.addEventListener("click", () => open());
  $("#addPostPhoto")?.addEventListener("click", () => open("photo"));
  $("#addPostVideo")?.addEventListener("click", () => open("video"));

  dialog.addEventListener("click", (event) => {
    const action = event.target.closest("[data-cp]")?.dataset.cp;

    if (action === "close") dialog.close();
    else if (action === "photo" || action === "video") {
      file.accept = action === "video" ? "video/*" : "image/*";
      file.click();
    } else if (event.target === dialog) dialog.close();
  });

  text.addEventListener("input", refresh);

  file.addEventListener("change", () => {
    const chosen = file.files?.[0];
    if (!chosen) return;

    clearMedia();
    file.value = "";

    mediaKind = chosen.type.startsWith("video/") ? "video" : "image";
    mediaUrl = URL.createObjectURL(chosen);

    const element = document.createElement(mediaKind === "video" ? "video" : "img");
    element.src = mediaUrl;

    if (mediaKind === "video") element.controls = true;
    else element.alt = "Selected photo";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove attachment");
    remove.innerHTML =
      '<svg class="icon" aria-hidden="true"><use href="#icon-x"></use></svg>';
    remove.addEventListener("click", () => {
      clearMedia();
      refresh();
    });

    preview.replaceChildren(element, remove);
    preview.hidden = false;
    refresh();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const body = text.value.trim();
    if (!body && !mediaUrl) return;

    feed.querySelector(".emptyState")?.remove();
    feed.prepend(buildPreviewPost(body));

    // The preview now owns the object URL, so don't revoke it here
    mediaUrl = null;
    mediaKind = "";
    text.value = "";
    preview.hidden = true;
    preview.replaceChildren();

    dialog.close();
    toast("Preview added — nothing is published yet");
  });

  function buildPreviewPost(body) {
    const card = document.createElement("article");
    card.className = "postCard isDraft";

    const header = document.createElement("div");
    header.className = "postHeader";

    const avatar = document.createElement("img");
    avatar.src = $("#profileAvatar")?.src || "";
    avatar.alt = "";

    const who = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = $("#profileName")?.textContent.trim() || "You";
    const time = document.createElement("time");
    time.textContent = "Just now";
    who.append(name, time);

    const tag = document.createElement("span");
    tag.className = "draftTag";
    tag.textContent = "Preview";

    header.append(avatar, who, tag);
    card.append(header);

    if (body) {
      const wrap = document.createElement("div");
      wrap.className = "postBody";
      const paragraph = document.createElement("p");
      paragraph.textContent = body;
      wrap.append(paragraph);
      card.append(wrap);
    }

    if (mediaUrl) {
      const media = document.createElement(mediaKind === "video" ? "video" : "img");
      media.className = "postMedia";
      media.src = mediaUrl;

      if (mediaKind === "video") media.controls = true;
      else media.alt = "Post photo";

      card.append(media);
    }

    return card;
  }
}

// ==========================================
// 8. ROTATING COMPOSER PROMPT
// ==========================================

function setupPromptRotator() {
  const button = $("#openPostComposer");
  if (!button || reduceMotion) return;

  const prompts = [
    button.textContent.trim(),
    "What did you learn at the last camp?",
    "Post a memory from the trail...",
    "Tell the crew what you've been up to...",
  ].filter(Boolean);

  if (prompts.length < 2) return;

  button.setAttribute("aria-label", "Write a post");
  button.textContent = "";

  const span = document.createElement("span");
  span.className = "promptText";
  span.textContent = prompts[0];
  button.append(span);

  let i = 0;

  setInterval(() => {
    if (document.hidden) return;

    span.classList.add("isOut");

    setTimeout(() => {
      i = (i + 1) % prompts.length;
      span.textContent = prompts[i];
      span.classList.remove("isOut");
    }, 350);
  }, 4200);
}
