// Suggestions under the header search box. Picking a Rover opens the public profile.
import { LINKS } from "../../data/homeData.js";
import { $, $$, esc } from "./homeTools.js";

const low = (v) =>
  String(v ?? "")
    .trim()
    .toLowerCase();

function find(members, q) {
  return members
    .map((m) => {
      const name = low(m.personalInfo?.fullName);
      const fields = [
        name,
        m.personalInfo?.nickname,
        m.id,
        m.academicInfo?.instituteRoll,
        m.academicInfo?.department,
        m.roverInfo?.rank,
        m.roverInfo?.position,
      ];
      if (!fields.some((f) => low(f).includes(q))) return null;
      const score = name.startsWith(q)
        ? 0
        : name.split(/\s+/).some((w) => w.startsWith(q))
          ? 1
          : 2;
      return { m, name, score };
    })
    .filter(Boolean)
    .sort((a, b) => a.score - b.score || a.name.localeCompare(b.name))
    .map((x) => x.m);
}

function mount(members, input, host) {
  if (!input || !host) return null;
  const box = document.createElement("ul");
  box.className = "hpSuggest";
  box.hidden = true;
  host.append(box);
  let active = -1;
  input.setAttribute("autocomplete", "off");

  const rows = () => $$("a", box);
  const mark = (i) => {
    const all = rows();
    active = all.length ? (i + all.length) % all.length : -1;
    all.forEach((a, n) => a.classList.toggle("on", n === active));
  };
  function update() {
    const q = low(input.value);
    if (!q) return (box.hidden = true);
    const found = find(members, q).slice(0, 6);
    box.innerHTML = found.length
      ? found
          .map((m) => {
            const name = m.personalInfo?.fullName || "";
            const initials = name
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w[0] || "")
              .join("")
              .toUpperCase();
            return `<li><a href="${LINKS.profile}?id=${encodeURIComponent(m.id)}"><span class="face">${esc(initials)}${m.roverInfo?.profileImage ? `<img src="${esc(m.roverInfo.profileImage)}" alt="" />` : ""}</span><b>${esc(name)}</b><small>${esc(m.roverInfo?.rank || "")}</small></a></li>`;
          })
          .join("")
      : `<li class="none">No members found for “${esc(input.value.trim())}”</li>`;
    $$("img", box).forEach((img) =>
      img.addEventListener("error", () => img.remove()),
    );
    active = -1;
    box.hidden = false;
  }
  input.addEventListener("input", update);
  input.addEventListener("focus", update);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      mark(active + 1);
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      mark(active - 1);
    }
    if (e.key === "Escape") box.hidden = true;
  });
  box.addEventListener("mousedown", (e) => e.preventDefault());
  document.addEventListener("click", (e) => {
    if (!host.contains(e.target)) box.hidden = true;
  });
  return () => {
    update();
    const all = rows();
    (all[active] || all[0])?.click();
  };
}

export function setupSearch(members) {
  const pick = {
    "header-search-form": mount(
      members,
      $("#header-search-input"),
      $("#header-search-form"),
    ),
    "mobile-search-form": mount(
      members,
      $("#mobile-search-input"),
      $("#mobile-search-panel"),
    ),
  };
  /* Enter opens the best match */
  $("#mainHeader").addEventListener(
    "submit",
    (e) => {
      if (!pick[e.target.id]) return;
      e.preventDefault();
      e.stopPropagation();
      pick[e.target.id]();
    },
    true,
  );
}
