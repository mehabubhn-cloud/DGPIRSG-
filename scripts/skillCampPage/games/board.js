/* ==========================================================================
   Game Tent: chess puzzles and table games
   ========================================================================== */
import { $, $$, rand, pick, range, shuffle, chooser } from "../core.js";

/* make a grid of buttons once, so keyboard focus is never lost */
function grid(host, cols, count, cls = "") {
  host.className = `skBoard ${cls}`;
  host.style.setProperty("--n", cols);
  host.innerHTML = range(count).map((i) => `<button type="button" data-i="${i}"></button>`).join("");
  return $$("button", host);
}
const onCell = (host, fn) =>
  (host.onclick = (e) => {
    const cell = e.target.closest("[data-i]");
    if (cell) fn(Number(cell.dataset.i), cell);
  });
function swipe(el, fn) {
  let from;
  el.addEventListener("pointerdown", (e) => (from = [e.clientX, e.clientY]));
  el.addEventListener("pointerup", (e) => {
    if (!from) return;
    const dx = e.clientX - from[0];
    const dy = e.clientY - from[1];
    from = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  });
}
const ARROWS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
function arrows(box, api, fn) {
  api.on(box.closest("dialog"), "keydown", (e) => {
    if (!ARROWS[e.key]) return;
    e.preventDefault();
    fn(ARROWS[e.key]);
  });
}
const pad = `<div class="skPad" aria-label="Move"><button type="button" data-dir="up" aria-label="Up">▲</button><button type="button" data-dir="left" aria-label="Left">◀</button><button type="button" data-dir="down" aria-label="Down">▼</button><button type="button" data-dir="right" aria-label="Right">▶</button></div>`;

/* ---------- chess: mate in one (every position checked with a chess library) ---------- */
const PUZZLES = [
  ["The back rank", "6k1/5ppp/8/8/8/8/5PPP/4R1K1", "w", ["e1e8"]],
  ["Queen's kiss", "7k/8/5KQ1/8/8/8/8/8", "w", ["g6g7"]],
  ["The four move trap", "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR", "w", ["h5f7"]],
  ["Smothered king", "6rk/6pp/8/6N1/8/8/8/6K1", "w", ["g5f7"]],
  ["Rook ladder", "7k/R7/1R6/8/8/8/8/6K1", "w", ["b6b8"]],
  ["Arabian mate", "7k/R7/5N2/8/8/8/8/6K1", "w", ["a7h7"]],
  ["Crossing bishops", "2kr4/3p4/8/8/5B2/8/8/4KB2", "w", ["f1a6"]],
  ["Queen on the back rank", "6k1/5p1p/6pB/8/8/8/5PPP/3Q2K1", "w", ["d1d8"]],
  ["A pawn grows up", "7k/5P2/6K1/8/8/8/8/8", "w", ["f7f8"]],
  ["Black strikes first", "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR", "b", ["d8h4"]],
  ["The knights close in", "rn1q1bnr/ppp1kB1p/3p2p1/4N3/4P3/2N5/PPPP1PPP/R1BbK2R", "w", ["c3d5"]],
  ["The opera finish", "1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4", "w", ["d1d8"]],
];
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const NAME = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const FILES = "abcdefgh";
function chess(box, api) {
  let at = rand(PUZZLES.length);
  let pieces, from, done, puzzle;
  box.innerHTML = `<p class="skAsk" data-title></p><div class="skWood"><div data-board></div></div><p class="skResult" role="status"></p>
    <div class="skRow"><button type="button" class="skBtn ghost" data-hint>💡 Hint</button><button type="button" class="skBtn ghost" data-show>👁 Show move</button><button type="button" class="skBtn ghost" data-reset>↺ Reset</button><button type="button" class="skBtn alt" data-next>♟ Next puzzle</button></div>`;
  const result = $(".skResult", box);
  const cells = grid($("[data-board]", box), 8, 64, "chess");
  const flipped = () => puzzle[2] === "b";
  // screen position (0 to 63) to square name, and back
  const name = (i) => {
    const j = flipped() ? 63 - i : i;
    return FILES[j % 8] + (8 - Math.floor(j / 8));
  };
  const cell = (sq) => cells.find((_, i) => name(i) === sq);
  const draw = () =>
    cells.forEach((c, i) => {
      const sq = name(i);
      const p = pieces[sq];
      c.textContent = p ? `${GLYPH[p.toLowerCase()]}\uFE0E` : "";
      c.className = `${(Math.floor(i / 8) + (i % 8)) % 2 ? "dark" : "light"} ${p ? (p === p.toUpperCase() ? "white" : "black") : ""} ${from === sq ? "sel" : ""}`;
      c.setAttribute("aria-label", p ? `${sq}, ${p === p.toUpperCase() ? "white" : "black"} ${NAME[p.toLowerCase()]}` : sq);
    });
  const load = () => {
    puzzle = PUZZLES[at];
    pieces = {};
    puzzle[1].split("/").forEach((row, r) => {
      let f = 0;
      for (const c of row) {
        if (/\d/.test(c)) f += Number(c);
        else pieces[FILES[f++] + (8 - r)] = c;
      }
    });
    from = null;
    done = false;
    result.textContent = "";
    result.className = "skResult";
    $("[data-title]", box).innerHTML = `Puzzle ${at + 1} of ${PUZZLES.length}: <b>${puzzle[0]}</b><br>${puzzle[2] === "w" ? "White" : "Black"} to move and checkmate in one.`;
    draw();
  };
  const play = (move) => {
    const [a, b] = [move.slice(0, 2), move.slice(2)];
    let piece = pieces[a];
    if (piece === "P" && b[1] === "8") piece = "Q";
    pieces[b] = piece;
    delete pieces[a];
    from = null;
    done = true;
    draw();
    cell(b).classList.add("landed");
    cells.find((c, i) => pieces[name(i)] === (puzzle[2] === "w" ? "k" : "K"))?.classList.add("mated");
  };
  onCell($("[data-board]", box), (i) => {
    if (done) return;
    const sq = name(i);
    const p = pieces[sq];
    const mine = p && (p === p.toUpperCase()) === (puzzle[2] === "w");
    if (mine) from = from === sq ? null : sq;
    else if (from) {
      if (puzzle[3].includes(from + sq)) {
        play(from + sq);
        result.className = "skResult good";
        result.textContent = "Checkmate! 👑";
        api.win(20);
        return;
      }
      result.className = "skResult bad";
      result.textContent = "That is not checkmate. Try another move.";
      from = null;
    }
    draw();
  });
  box.addEventListener("click", (e) => {
    if (e.target.closest("[data-next]")) {
      at = (at + 1) % PUZZLES.length;
      load();
    } else if (e.target.closest("[data-reset]")) load();
    else if (e.target.closest("[data-hint]") && !done) {
      from = puzzle[3][0].slice(0, 2);
      draw();
      result.className = "skResult";
      result.textContent = "Move the highlighted piece.";
    } else if (e.target.closest("[data-show]") && !done) {
      play(puzzle[3][0]);
      result.className = "skResult";
      result.textContent = `The move was ${puzzle[3][0].slice(0, 2)} to ${puzzle[3][0].slice(2)}.`;
    }
  });
  load();
}

/* ---------- noughts and crosses ---------- */
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const line3 = (b) => LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]);
function minimax(b, turn) {
  const won = line3(b);
  if (won) return { score: b[won[0]] === "O" ? 1 : -1 };
  if (b.every(Boolean)) return { score: 0 };
  let best = { score: turn === "O" ? -2 : 2 };
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = turn;
    const { score } = minimax(b, turn === "O" ? "X" : "O");
    b[i] = "";
    if (turn === "O" ? score > best.score : score < best.score) best = { score, i };
  }
  return best;
}
function noughts(box, api) {
  let board, over, level = "easy";
  box.innerHTML = `<div class="skSeg" data-level></div><p class="skAsk">You are ✕. Get three in a row.</p><div data-board></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>New game</button></div>`;
  const cells = grid($("[data-board]", box), 3, 9, "xo");
  const result = $(".skResult", box);
  const draw = () => {
    const won = line3(board);
    cells.forEach((c, i) => {
      c.textContent = board[i] === "X" ? "✕" : board[i] === "O" ? "◯" : "";
      c.className = `${board[i]} ${won?.includes(i) ? "win" : ""}`;
      c.setAttribute("aria-label", `Square ${i + 1} ${board[i] || "empty"}`);
    });
  };
  const finish = () => {
    const won = line3(board);
    if (!won && !board.every(Boolean)) return false;
    over = true;
    if (won && board[won[0]] === "X") {
      result.textContent = "You win!";
      result.className = "skResult good";
      api.win(level === "easy" ? 10 : 30);
    } else if (!won) {
      result.textContent = level === "hard" ? "A draw. You held the computer!" : "A draw.";
      result.className = "skResult";
      if (level === "hard") api.win(10);
    } else {
      result.textContent = "The computer wins.";
      result.className = "skResult bad";
    }
    return true;
  };
  const start = () => {
    board = Array(9).fill("");
    over = false;
    result.textContent = "";
    draw();
  };
  let waiting = false;
  onCell($("[data-board]", box), (i) => {
    if (over || waiting || board[i]) return;
    board[i] = "X";
    draw();
    if (finish()) return;
    waiting = true;
    api.after(350, () => {
      waiting = false;
      const free = range(9).filter((k) => !board[k]);
      if (!free.length || over || board.every((v) => !v)) return;
      const move = level === "hard" || Math.random() < 0.35 ? minimax(board, "O").i : pick(free);
      board[move] = "O";
      draw();
      finish();
    });
  });
  $("[data-new]", box).addEventListener("click", start);
  chooser($("[data-level]", box), [["easy", "Easy"], ["hard", "Hard"]], level, (v) => {
    level = v;
    start();
  });
  start();
}

/* ---------- connect four ---------- */
const W = 7, H = 6;
const windows = [];
for (let r = 0; r < H; r++)
  for (let c = 0; c < W; c++)
    [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(([dr, dc]) => {
      const cells = range(4).map((k) => [r + dr * k, c + dc * k]);
      if (cells.every(([y, x]) => y >= 0 && y < H && x >= 0 && x < W)) windows.push(cells.map(([y, x]) => y * W + x));
    });
const four = (b) => windows.find((w) => b[w[0]] && w.every((i) => b[i] === b[w[0]]));
const drop = (b, c) => {
  for (let r = H - 1; r >= 0; r--) if (!b[r * W + c]) return r * W + c;
  return -1;
};
function value(b) {
  let score = 0;
  for (const w of windows) {
    let me = 0, you = 0;
    for (const i of w) b[i] === 2 ? me++ : b[i] === 1 ? you++ : 0;
    if (me && !you) score += [0, 1, 6, 40, 10000][me];
    if (you && !me) score -= [0, 1, 7, 55, 10000][you];
  }
  return score;
}
function search(b, depth, alpha, beta, turn) {
  const won = four(b);
  if (won) return { score: b[won[0]] === 2 ? 100000 + depth : -100000 - depth };
  if (!depth) return { score: value(b) };
  let best = { score: turn === 2 ? -Infinity : Infinity, col: -1 };
  for (const c of [3, 2, 4, 1, 5, 0, 6]) {
    const i = drop(b, c);
    if (i < 0) continue;
    b[i] = turn;
    const { score } = search(b, depth - 1, alpha, beta, 3 - turn);
    b[i] = 0;
    if (turn === 2 ? score > best.score : score < best.score) best = { score, col: c };
    turn === 2 ? (alpha = Math.max(alpha, score)) : (beta = Math.min(beta, score));
    if (alpha >= beta) break;
  }
  return best.col < 0 ? { score: 0 } : best;
}
function connectFour(box, api) {
  let board, over, busy, level = "easy";
  box.innerHTML = `<div class="skSeg" data-level></div><p class="skAsk">Tap a column to drop your red disc. Connect four.</p><div data-board></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>New game</button></div>`;
  const host = $("[data-board]", box);
  const cells = grid(host, W, W * H, "four");
  const result = $(".skResult", box);
  const draw = (last) => {
    const won = four(board);
    cells.forEach((c, i) => {
      c.className = `${["", "red", "yellow"][board[i]]} ${won?.includes(i) ? "win" : ""} ${i === last ? "fall" : ""}`;
      c.style.setProperty("--row", Math.floor(i / W) + 1);
      c.setAttribute("aria-label", `Column ${(i % W) + 1}, row ${Math.floor(i / W) + 1}: ${["empty", "red", "yellow"][board[i]]}`);
    });
  };
  const finish = () => {
    const won = four(board);
    if (!won && board.some((v) => !v)) return false;
    over = true;
    const you = won && board[won[0]] === 1;
    result.textContent = you ? "Four in a row. You win!" : won ? "The computer connected four." : "The board is full. A draw.";
    result.className = `skResult ${you ? "good" : won ? "bad" : ""}`;
    if (you) api.win(level === "easy" ? 15 : 35);
    return true;
  };
  const start = () => {
    board = Array(W * H).fill(0);
    over = busy = false;
    result.textContent = "";
    draw();
  };
  onCell(host, (n) => {
    const i = drop(board, n % W);
    if (over || busy || i < 0) return;
    board[i] = 1;
    draw(i);
    if (finish()) return;
    busy = true;
    const game = board;
    api.after(450, () => {
      if (game !== board) return;
      const col = search(board, level === "easy" ? 2 : 5, -Infinity, Infinity, 2).col;
      const j = drop(board, col >= 0 ? col : range(W).find((c) => drop(board, c) >= 0));
      board[j] = 2;
      busy = false;
      draw(j);
      finish();
    });
  });
  $("[data-new]", box).addEventListener("click", start);
  chooser($("[data-level]", box), [["easy", "Easy"], ["hard", "Hard"]], level, (v) => {
    level = v;
    start();
  });
  start();
}

/* ---------- memory match ---------- */
const PICS = ["🏕️", "🔥", "🧭", "🎒", "🔦", "🪢", "⛰️", "🛶", "🌲", "🦉", "🗺️", "⛺"];
function memory(box, api) {
  let deck, open, found, moves, pairs = 8, busy;
  box.innerHTML = `<div class="skSeg" data-level></div><p class="skAsk">Turn two cards. Find every pair.</p><div data-board></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>Shuffle again</button></div>`;
  const host = $("[data-board]", box);
  const result = $(".skResult", box);
  let cells;
  const start = () => {
    deck = shuffle(shuffle(PICS).slice(0, pairs).flatMap((p) => [p, p]));
    open = [];
    found = 0;
    moves = 0;
    busy = false;
    cells = grid(host, 4, deck.length, "memory");
    cells.forEach((c, i) => {
      c.innerHTML = `<span><i></i><b>${deck[i]}</b></span>`;
      c.setAttribute("aria-label", `Card ${i + 1}, face down`);
    });
    result.textContent = "Moves: 0";
    result.className = "skResult";
  };
  onCell(host, (i, c) => {
    if (busy || c.classList.contains("up")) return;
    c.classList.add("up");
    c.setAttribute("aria-label", `Card ${i + 1}: ${deck[i]}`);
    open.push(i);
    if (open.length < 2) return;
    moves += 1;
    result.textContent = `Moves: ${moves}`;
    const [a, b] = open;
    open = [];
    if (deck[a] === deck[b]) {
      [cells[a], cells[b]].forEach((x) => x.classList.add("match"));
      found += 1;
      if (found === pairs) {
        result.textContent = `All pairs found in ${moves} moves!`;
        result.className = "skResult good";
        api.win(pairs === 8 ? 20 : 30);
        api.best(moves, { low: true, suffix: " moves", key: `m${pairs}` });
      }
    } else {
      busy = true;
      const round = cells;
      api.after(800, () => {
        if (round !== cells) return;
        [a, b].forEach((k) => {
          cells[k].classList.remove("up");
          cells[k].setAttribute("aria-label", `Card ${k + 1}, face down`);
        });
        busy = false;
      });
    }
  });
  $("[data-new]", box).addEventListener("click", start);
  chooser($("[data-level]", box), [["8", "8 pairs"], ["12", "12 pairs"]], "8", (v) => {
    pairs = Number(v);
    start();
  });
  start();
}

/* ---------- sliding tiles ---------- */
const beside = (a, b, n) => Math.abs(Math.floor(a / n) - Math.floor(b / n)) + Math.abs((a % n) - (b % n)) === 1;
function sliding(box, api) {
  let n = 3, tiles, moves, over, cells;
  box.innerHTML = `<div class="skSeg" data-level></div><p class="skAsk">Slide the tiles into order, with the space last.</p><div data-board></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>Mix again</button></div>`;
  const host = $("[data-board]", box);
  const result = $(".skResult", box);
  const solved = () => tiles.every((v, i) => v === (i + 1) % (n * n));
  const draw = () =>
    cells.forEach((c, i) => {
      c.textContent = tiles[i] || "";
      c.className = tiles[i] ? (tiles[i] === i + 1 ? "home" : "") : "gap";
      c.setAttribute("aria-label", tiles[i] ? `Tile ${tiles[i]}` : "Space");
    });
  const start = () => {
    tiles = range(n * n).map((i) => (i + 1) % (n * n));
    // mix with real moves, so it can always be solved
    let gap = n * n - 1;
    let last = -1;
    for (let k = 0; k < n * n * 25 || solved(); k++) {
      const to = pick(range(n * n).filter((i) => beside(i, gap, n) && i !== last));
      [tiles[gap], tiles[to]] = [tiles[to], tiles[gap]];
      last = gap;
      gap = to;
    }
    moves = 0;
    over = false;
    cells = grid(host, n, n * n, "slide");
    result.textContent = "Moves: 0";
    result.className = "skResult";
    draw();
  };
  onCell(host, (i) => {
    const gap = tiles.indexOf(0);
    if (over || !beside(i, gap, n)) return;
    [tiles[gap], tiles[i]] = [tiles[i], tiles[gap]];
    moves += 1;
    draw();
    cells[gap].classList.add("pop");
    result.textContent = `Moves: ${moves}`;
    if (solved()) {
      over = true;
      result.textContent = `Solved in ${moves} moves!`;
      result.className = "skResult good";
      api.win(n === 3 ? 25 : 50);
      api.best(moves, { low: true, suffix: " moves", key: `s${n}` });
    }
  });
  $("[data-new]", box).addEventListener("click", start);
  chooser($("[data-level]", box), [["3", "3 × 3"], ["4", "4 × 4"]], "3", (v) => {
    n = Number(v);
    start();
  });
  start();
}

/* ---------- mini sudoku (6 × 6) ---------- */
const canPlace = (g, i, v) => {
  const r = Math.floor(i / 6), c = i % 6;
  return !range(36).some((k) => {
    if (k === i || g[k] !== v) return false;
    const kr = Math.floor(k / 6), kc = k % 6;
    return kr === r || kc === c || (Math.floor(kr / 2) === Math.floor(r / 2) && Math.floor(kc / 3) === Math.floor(c / 3));
  });
};
function solutions(g, limit = 2) {
  const i = g.indexOf(0);
  if (i < 0) return 1;
  let found = 0;
  for (let v = 1; v <= 6 && found < limit; v++) {
    if (!canPlace(g, i, v)) continue;
    g[i] = v;
    found += solutions(g, limit - found);
    g[i] = 0;
  }
  return found;
}
function makeSudoku(holes) {
  const full = Array(36).fill(0);
  (function fill(i) {
    if (i === 36) return true;
    for (const v of shuffle([1, 2, 3, 4, 5, 6])) {
      if (!canPlace(full, i, v)) continue;
      full[i] = v;
      if (fill(i + 1)) return true;
      full[i] = 0;
    }
    return false;
  })(0);
  const puzzle = [...full];
  let removed = 0;
  for (const i of shuffle(range(36))) {
    if (removed === holes) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (solutions([...puzzle]) === 1) removed += 1;
    else puzzle[i] = keep;
  }
  return puzzle;
}
function sudoku(box, api) {
  let level = "18", given, values, sel, over;
  box.innerHTML = `<div class="skSeg" data-level></div><p class="skAsk">Fill 1 to 6 once in every row, column and box.</p><div data-board></div>
    <div class="skNums">${[1, 2, 3, 4, 5, 6].map((v) => `<button type="button" data-num="${v}">${v}</button>`).join("")}<button type="button" data-num="0" aria-label="Erase">⌫</button></div>
    <p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>New puzzle</button></div>`;
  const host = $("[data-board]", box);
  const cells = grid(host, 6, 36, "sudoku");
  const result = $(".skResult", box);
  const draw = () =>
    cells.forEach((c, i) => {
      const clash = values[i] && !canPlace(values, i, values[i]);
      c.textContent = values[i] || "";
      c.className = [given[i] ? "given" : "", sel === i ? "sel" : "", clash ? "clash" : ""].join(" ");
      c.setAttribute("aria-label", `Row ${Math.floor(i / 6) + 1}, column ${(i % 6) + 1}: ${values[i] || "empty"}`);
    });
  const start = () => {
    given = makeSudoku(Number(level));
    values = [...given];
    sel = given.indexOf(0);
    over = false;
    result.textContent = "";
    draw();
  };
  const put = (v) => {
    if (over || sel < 0 || given[sel]) return;
    values[sel] = v;
    draw();
    if (values.every((x, i) => x && canPlace(values, i, x))) {
      over = true;
      result.textContent = "Solved!";
      result.className = "skResult good";
      api.win(level === "18" ? 25 : 40);
    }
  };
  onCell(host, (i) => {
    sel = i;
    draw();
  });
  $(".skNums", box).addEventListener("click", (e) => {
    const b = e.target.closest("[data-num]");
    if (b) put(Number(b.dataset.num));
  });
  api.on(box.closest("dialog"), "keydown", (e) => {
    if (/^[1-6]$/.test(e.key)) put(Number(e.key));
    else if (e.key === "Backspace" || e.key === "Delete") put(0);
  });
  $("[data-new]", box).addEventListener("click", start);
  chooser($("[data-level]", box), [["18", "Easy"], ["25", "Hard"]], level, (v) => {
    level = v;
    start();
  });
  start();
}

/* ---------- mine field ---------- */
function mines(box, api) {
  const N = 9, COUNT = 10;
  let bombs, shown, flags, over, flagging = false, began;
  box.innerHTML = `<p class="skAsk">Open every safe square. A number tells how many mines touch it.</p>
    <div class="skSeg" data-level></div><div data-board></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>New field</button></div>`;
  const host = $("[data-board]", box);
  const cells = grid(host, N, N * N, "mines");
  const result = $(".skResult", box);
  const near = (i) =>
    range(N * N).filter((k) => k !== i && Math.abs(Math.floor(k / N) - Math.floor(i / N)) <= 1 && Math.abs((k % N) - (i % N)) <= 1);
  const count = (i) => near(i).filter((k) => bombs.has(k)).length;
  const draw = () =>
    cells.forEach((c, i) => {
      const open = shown.has(i);
      const boom = over && bombs.has(i);
      c.textContent = boom ? "💣" : open ? count(i) || "" : flags.has(i) ? "🚩" : "";
      c.className = open ? `open n${count(i)}` : boom ? "boom" : "";
      c.setAttribute("aria-label", `Square ${i + 1}: ${open ? `${count(i)} mines near` : flags.has(i) ? "flagged" : "closed"}`);
    });
  const left = () => (result.textContent = `Mines: ${COUNT}. Flags: ${flags.size}.`);
  const start = () => {
    bombs = new Set();
    shown = new Set();
    flags = new Set();
    over = false;
    began = false;
    result.className = "skResult";
    left();
    draw();
  };
  const flag = (i) => {
    if (over || shown.has(i)) return;
    flags.has(i) ? flags.delete(i) : flags.add(i);
    left();
    draw();
  };
  const open = (i) => {
    if (over || shown.has(i) || flags.has(i)) return;
    if (!began) {
      // the first square and its neighbours are always safe
      const safe = [i, ...near(i)];
      bombs = new Set(shuffle(range(N * N).filter((k) => !safe.includes(k))).slice(0, COUNT));
      began = true;
    }
    if (bombs.has(i)) {
      over = true;
      draw();
      result.textContent = "Boom! That was a mine.";
      result.className = "skResult bad";
      return;
    }
    const queue = [i];
    while (queue.length) {
      const k = queue.pop();
      if (shown.has(k) || flags.has(k)) continue;
      shown.add(k);
      if (!count(k)) queue.push(...near(k));
    }
    draw();
    if (shown.size === N * N - COUNT) {
      over = true;
      draw();
      result.textContent = "Field cleared!";
      result.className = "skResult good";
      api.win(40);
    }
  };
  onCell(host, (i) => (flagging ? flag(i) : open(i)));
  host.oncontextmenu = (e) => {
    const c = e.target.closest("[data-i]");
    if (!c) return;
    e.preventDefault();
    flag(Number(c.dataset.i));
  };
  $("[data-new]", box).addEventListener("click", start);
  chooser($("[data-level]", box), [["open", "⛏️ Open"], ["flag", "🚩 Flag"]], "open", (v) => (flagging = v === "flag"));
  start();
}

/* ---------- 2048 ---------- */
function slideRow(row) {
  const values = row.filter(Boolean);
  let gained = 0;
  for (let i = 0; i < values.length - 1; i++)
    if (values[i] === values[i + 1]) {
      values[i] *= 2;
      gained += values[i];
      values.splice(i + 1, 1);
    }
  return [[...values, ...Array(4 - values.length).fill(0)], gained];
}
function twenty48(box, api) {
  let b, score, goal, over;
  box.innerHTML = `<p class="skAsk">Swipe or use the arrows. Equal numbers join. Each new tile of 128 or more earns points.</p><p class="skScore"></p><div data-board></div><p class="skResult" role="status"></p>${pad}<div class="skRow"><button type="button" class="skBtn alt" data-new>New game</button></div>`;
  const host = $("[data-board]", box);
  const cells = grid(host, 4, 16, "t2048");
  const result = $(".skResult", box);
  const lines = (dir) =>
    range(4).map((n) =>
      range(4).map((k) => {
        const m = dir === "right" || dir === "down" ? 3 - k : k;
        return dir === "left" || dir === "right" ? n * 4 + m : m * 4 + n;
      }),
    );
  const draw = (fresh) => {
    cells.forEach((c, i) => {
      c.textContent = b[i] || "";
      c.className = b[i] ? `v${Math.min(b[i], 2048)} ${i === fresh ? "pop" : ""}` : "";
      c.tabIndex = -1;
      c.setAttribute("aria-label", b[i] || "empty");
    });
    $(".skScore", box).innerHTML = `Score <b>${score}</b>`;
  };
  const add = () => {
    const i = pick(range(16).filter((k) => !b[k]));
    b[i] = Math.random() < 0.9 ? 2 : 4;
    return i;
  };
  const stuck = () => ["left", "up", "right", "down"].every((d) => lines(d).every((l) => slideRow(l.map((i) => b[i]))[0].every((v, k) => v === b[l[k]])));
  const move = (dir) => {
    if (over) return;
    let changed = false;
    for (const line of lines(dir)) {
      const [next, gained] = slideRow(line.map((i) => b[i]));
      line.forEach((i, k) => {
        if (b[i] !== next[k]) changed = true;
        b[i] = next[k];
      });
      score += gained;
    }
    if (!changed) return;
    draw(add());
    const top = Math.max(...b);
    if (top >= goal) {
      result.textContent = `You made ${top}!`;
      result.className = "skResult good";
      api.win(Math.round(top / 16));
      goal = top * 2;
    }
    api.best(score, { suffix: " score" });
    if (stuck()) {
      over = true;
      result.textContent = `No moves left. Score: ${score}`;
      result.className = "skResult bad";
    }
  };
  const start = () => {
    b = Array(16).fill(0);
    score = 0;
    goal = 128;
    over = false;
    result.textContent = "";
    add();
    add();
    draw();
  };
  swipe(host, move);
  arrows(box, api, move);
  $(".skPad", box).addEventListener("click", (e) => {
    const d = e.target.closest("[data-dir]")?.dataset.dir;
    if (d) move(d);
  });
  $("[data-new]", box).addEventListener("click", start);
  start();
}

/* ---------- lights out ---------- */
function lights(box, api) {
  let on, moves, over;
  box.innerHTML = `<p class="skAsk">Put out every lamp. Pressing one also flips its neighbours.</p><div data-board></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>New puzzle</button></div>`;
  const host = $("[data-board]", box);
  const cells = grid(host, 5, 25, "lights");
  const result = $(".skResult", box);
  const press = (i) => [i, i - 5, i + 5, i % 5 ? i - 1 : -1, i % 5 < 4 ? i + 1 : -1].forEach((k) => k >= 0 && k < 25 && (on[k] = !on[k]));
  const draw = () =>
    cells.forEach((c, i) => {
      c.className = on[i] ? "on" : "";
      c.setAttribute("aria-label", `Lamp ${i + 1}: ${on[i] ? "lit" : "off"}`);
    });
  const start = () => {
    on = Array(25).fill(false);
    // pressing from a dark board means it can always be solved
    do shuffle(range(25)).slice(0, 4 + rand(4)).forEach(press);
    while (!on.some(Boolean));
    moves = 0;
    over = false;
    result.textContent = "";
    result.className = "skResult";
    draw();
  };
  onCell(host, (i) => {
    if (over) return;
    press(i);
    moves += 1;
    draw();
    result.textContent = `Moves: ${moves}`;
    if (!on.some(Boolean)) {
      over = true;
      result.textContent = `All dark in ${moves} moves!`;
      result.className = "skResult good";
      api.win(30);
      api.best(moves, { low: true, suffix: " moves" });
    }
  });
  $("[data-new]", box).addEventListener("click", start);
  start();
}

/* ---------- queens puzzle ---------- */
function queens(box, api) {
  let n = 5, set, over, cells;
  box.innerHTML = `<div class="skSeg" data-level></div><p class="skAsk" data-ask></p><div data-board></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>Clear the board</button></div>`;
  const host = $("[data-board]", box);
  const result = $(".skResult", box);
  const attacks = (a, b) => {
    const [ar, ac, br, bc] = [Math.floor(a / n), a % n, Math.floor(b / n), b % n];
    return ar === br || ac === bc || Math.abs(ar - br) === Math.abs(ac - bc);
  };
  const draw = () => {
    cells.forEach((c, i) => {
      const bad = set.has(i) && [...set].some((k) => k !== i && attacks(i, k));
      c.textContent = set.has(i) ? "♛\uFE0E" : "";
      c.className = `${(Math.floor(i / n) + (i % n)) % 2 ? "dark" : "light"} ${set.has(i) ? "black" : ""} ${bad ? "clash" : ""}`;
      c.setAttribute("aria-label", `Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}${set.has(i) ? ", queen" : ""}`);
    });
    result.textContent = `Queens: ${set.size} of ${n}`;
    result.className = "skResult";
    if (set.size === n && [...set].every((a) => [...set].every((b) => a === b || !attacks(a, b)))) {
      over = true;
      result.textContent = "All queens are safe!";
      result.className = "skResult good";
      api.win(n * 5);
    }
  };
  const start = () => {
    set = new Set();
    over = false;
    cells = grid(host, n, n * n, "chess queens");
    $("[data-ask]", box).textContent = `Place ${n} queens so that none can attack another (same row, column or diagonal).`;
    draw();
  };
  onCell(host, (i) => {
    if (over) return;
    if (set.has(i)) set.delete(i);
    else if (set.size < n) set.add(i);
    draw();
  });
  $("[data-new]", box).addEventListener("click", start);
  chooser($("[data-level]", box), [["5", "5 queens"], ["6", "6 queens"], ["8", "8 queens"]], "5", (v) => {
    n = Number(v);
    start();
  });
  start();
}

/* ---------- snake ---------- */
function snake(box, api) {
  const N = 17;
  let body, dir, queue, food, score, timer, running;
  box.innerHTML = `<p class="skAsk">Eat the berries. Do not hit the walls or yourself. Swipe, or use arrows.</p><p class="skScore"></p><canvas class="skSnake" width="340" height="340" aria-label="Snake game board"></canvas><p class="skResult" role="status"></p>${pad}<div class="skRow"><button type="button" class="skBtn alt" data-new>▶ Start</button></div>`;
  const canvas = $("canvas", box);
  const g = canvas.getContext("2d");
  const size = canvas.width / N;
  const result = $(".skResult", box);
  const WAYS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const draw = () => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        g.fillStyle = (x + y) % 2 ? "#3f7f46" : "#478c4f";
        g.fillRect(x * size, y * size, size, size);
      }
    const dot = (x, y, r, colour) => {
      g.fillStyle = colour;
      g.beginPath();
      g.arc(x * size + size / 2, y * size + size / 2, r, 0, 7);
      g.fill();
    };
    dot(food[0], food[1], size * 0.38, "#e8323f");
    body.forEach(([x, y], i) => dot(x, y, size * (i ? 0.46 : 0.54), i ? (i % 2 ? "#f4c542" : "#e8a92c") : "#ffd95c"));
    const [hx, hy] = body[0];
    dot(hx, hy, size * 0.13, "#1d2733");
    $(".skScore", box).innerHTML = `Berries <b>${score}</b>`;
  };
  const place = () => {
    do food = [rand(N), rand(N)];
    while (body.some(([x, y]) => x === food[0] && y === food[1]));
  };
  const end = () => {
    running = false;
    clearInterval(timer);
    result.textContent = `Game over. Berries: ${score}`;
    result.className = "skResult bad";
    $("[data-new]", box).textContent = "▶ Play again";
    if (score >= 5) api.win(Math.min(score * 2, 40));
    if (score) api.best(score, { suffix: " berries" });
  };
  const step = () => {
    if (queue.length) dir = queue.shift();
    const head = [body[0][0] + WAYS[dir][0], body[0][1] + WAYS[dir][1]];
    const eats = head[0] === food[0] && head[1] === food[1];
    const rest = eats ? body : body.slice(0, -1);
    if (head.some((v) => v < 0 || v >= N) || rest.some(([x, y]) => x === head[0] && y === head[1])) return end();
    body = [head, ...rest];
    if (eats) {
      score += 1;
      place();
    }
    draw();
  };
  const reset = () => {
    body = [[5, 8], [4, 8], [3, 8]];
    dir = "right";
    queue = [];
    score = 0;
    place();
    draw();
  };
  const start = () => {
    clearInterval(timer);
    reset();
    result.textContent = "";
    running = true;
    timer = api.every(150, step);
    $("[data-new]", box).textContent = "↺ Restart";
  };
  const turn = (d) => {
    if (!running) return;
    const last = queue.at(-1) ?? dir;
    if (WAYS[d][0] === -WAYS[last][0] && WAYS[d][1] === -WAYS[last][1]) return;
    if (d !== last && queue.length < 3) queue.push(d);
  };
  swipe(canvas, turn);
  arrows(box, api, turn);
  $(".skPad", box).addEventListener("pointerdown", (e) => {
    const d = e.target.closest("[data-dir]")?.dataset.dir;
    if (d) turn(d);
  });
  // the pad also works from the keyboard
  $(".skPad", box).addEventListener("click", (e) => e.detail === 0 && turn(e.target.closest("[data-dir]")?.dataset.dir));
  $("[data-new]", box).addEventListener("click", start);
  reset();
}

export default [
  { id: "chess", zone: "tent", icon: "♞", name: "Chess puzzles", tagline: "Checkmate in one move", how: "Tap your piece, then the square it should go to. Only a checkmating move counts.", play: chess },
  { id: "xo", zone: "tent", icon: "❌", name: "Noughts and crosses", tagline: "Beat the computer", how: "On Hard the computer does not make mistakes, so a draw is a good result.", play: noughts },
  { id: "four", zone: "tent", icon: "🔴", name: "Connect four", tagline: "Four discs in a line", how: "Discs fall to the lowest free place. Line up four across, down or diagonally.", play: connectFour },
  { id: "memory", zone: "tent", icon: "🃏", name: "Memory match", tagline: "Find the camp pairs", how: "Remember where each picture is. Fewer moves is better.", play: memory },
  { id: "slide", zone: "tent", icon: "🧩", name: "Sliding puzzle", tagline: "Put the tiles in order", how: "Tap a tile next to the space to slide it. Green tiles are already in place.", play: sliding },
  { id: "sudoku", zone: "tent", icon: "9️⃣", name: "Mini sudoku", tagline: "Numbers 1 to 6", how: "Tap a square, then a number. Red squares clash with another.", play: sudoku },
  { id: "mines", zone: "tent", icon: "💣", name: "Mine field", tagline: "Step carefully", how: "Switch to Flag to mark a mine. On a computer you can also right-click.", play: mines },
  { id: "2048", zone: "tent", icon: "🔢", name: "2048", tagline: "Join the numbers", how: "All tiles slide together. Keep the biggest tile in a corner.", play: twenty48 },
  { id: "lights", zone: "tent", icon: "💡", name: "Lights out", tagline: "Darken the camp", how: "Each press changes a plus shape of lamps.", play: lights },
  { id: "queens", zone: "tent", icon: "♛", name: "Queens puzzle", tagline: "No queen may attack", how: "Tap to place or remove a queen. Red queens can attack each other.", play: queens },
  { id: "snake", zone: "tent", icon: "🐍", name: "Snake", tagline: "Grow as long as you can", how: "Five or more berries earns points.", play: snake },
];
