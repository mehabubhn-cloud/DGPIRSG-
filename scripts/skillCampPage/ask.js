/* A round of multiple choice questions, shared by the quizzes.
   Each item: { q, a: right answer, wrong: [others], why, pic } */
import { $, $$, esc, rand, shuffle } from "./core.js";

export function askRound(box, api, { items, count = 8, seconds = 0, lifelines = false, onAgain }) {
  const round = shuffle(items).slice(0, count);
  let at = 0, score = 0, timer = null, done = false;
  const used = { half: false, skip: false };

  box.innerHTML = `<div class="skDots">${round.map(() => "<i></i>").join("")}</div>
    ${seconds ? '<div class="skTime"><i></i></div>' : ""}
    <div data-stage></div>`;
  const stage = $("[data-stage]", box);
  const dots = $$(".skDots i", box);
  const bar = $(".skTime i", box);
  const stop = () => clearInterval(timer);
  api.cleanup(stop);

  function clock() {
    if (!seconds) return;
    stop();
    const end = Date.now() + seconds * 1000;
    timer = api.every(100, () => {
      const left = Math.max(0, (end - Date.now()) / 1000);
      bar.style.width = `${(left / seconds) * 100}%`;
      if (!left) answer(null);
    });
  }

  function show() {
    const item = round[at];
    done = false;
    dots[at].className = "now";
    stage.innerHTML = `<div class="skQ">${item.pic ? `<div class="skPic">${item.pic}</div>` : ""}<p><small>Question ${at + 1} of ${round.length}</small>${esc(item.q)}</p></div>
      <div class="skChoices">${shuffle([item.a, ...item.wrong]).map((c, i) => `<button type="button" style="--i:${i}" data-c="${encodeURIComponent(c)}">${esc(c)}</button>`).join("")}</div>
      ${lifelines ? `<div class="skRow"><button type="button" class="skBtn ghost" data-half ${used.half ? "disabled" : ""}>✂️ 50 : 50</button><button type="button" class="skBtn ghost" data-skip ${used.skip ? "disabled" : ""}>⏭ Skip once</button></div>` : ""}
      <p class="skResult" role="status"></p><p class="skWhy" hidden></p>
      <div class="skRow"><button type="button" class="skBtn" data-next hidden>${at + 1 === round.length ? "See my score" : "Next question"}</button></div>`;
    clock();
  }

  function answer(btn, skipped = false) {
    if (done) return;
    done = true;
    stop();
    const item = round[at];
    const buttons = $$("[data-c]", stage);
    buttons.forEach((b) => {
      b.disabled = true;
      if (decodeURIComponent(b.dataset.c) === item.a) b.classList.add("right");
    });
    const right = !!btn && decodeURIComponent(btn.dataset.c) === item.a;
    if (right) score += 1;
    else btn?.classList.add("wrong");
    dots[at].className = right ? "ok" : skipped ? "" : "no";
    const result = $(".skResult", stage);
    result.className = `skResult ${right ? "good" : skipped ? "" : "bad"}`;
    result.textContent = right ? "Correct!" : skipped ? "Skipped." : btn ? "Not this one." : "Time is up.";
    const why = $(".skWhy", stage);
    why.textContent = item.why ?? "";
    why.hidden = !item.why;
    $$("[data-half],[data-skip]", stage).forEach((b) => (b.disabled = true));
    const next = $("[data-next]", stage);
    next.hidden = false;
    next.focus({ preventScroll: true });
  }

  function finish() {
    const pct = score / round.length;
    bar?.parentElement.remove();
    stage.innerHTML = `<div class="skFinal"><span aria-hidden="true">${pct === 1 ? "🏆" : pct >= 0.6 ? "🎉" : "🌱"}</span><h3>${score} / ${round.length}</h3>
      <p>${pct === 1 ? "A perfect round!" : pct >= 0.6 ? "Well done." : "Keep practising. Another round will help."}</p>
      <button type="button" class="skBtn alt" data-again>Play again</button></div>`;
    if (pct >= 0.6) api.win(score * 3);
    api.best(score, { suffix: ` / ${round.length}` });
  }

  stage.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t || t.disabled) return;
    if (t.dataset.c) answer(t);
    else if ("next" in t.dataset) {
      at += 1;
      if (at < round.length) show();
      else finish();
    } else if ("skip" in t.dataset) {
      used.skip = true;
      answer(null, true);
    } else if ("half" in t.dataset) {
      used.half = true;
      t.disabled = true;
      const wrong = shuffle($$("[data-c]", stage).filter((b) => decodeURIComponent(b.dataset.c) !== round[at].a));
      wrong.slice(0, Math.max(1, wrong.length - 1)).forEach((b) => {
        b.disabled = true;
        b.classList.add("gone");
      });
    } else if ("again" in t.dataset) onAgain?.();
  });
  show();
}

/* pick a different item from last time */
export const another = (list, last) => {
  if (list.length < 2) return 0;
  let next;
  do next = rand(list.length);
  while (next === last);
  return next;
};
