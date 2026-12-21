(function () {
  const CFG = window.DASH_CONFIG;

  // ----- Estado global (se resetea en cada recarga) -----
  const state = {
    playerId: null,
    solved: {
      wordle: false,
      connections: false,
      strands: false
    },
    prizeUnlocked: false,
    celebratedAll: false
  };

  // ----- Helpers -----
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function setClue(el, label, text) {
    const tag = document.createElement("span");
    tag.className = "clue-label";
    tag.textContent = label;
    el.replaceChildren(tag, text);
  }

  function getPlayerById(id) {
    if (!id) return null;
    return CFG.team.find((p) => p.id.toLowerCase() === String(id).toLowerCase()) || null;
  }

  function getExpectedCode() {
    return [...CFG.team]
      .sort((a, b) => a.order - b.order)
      .map((p) => p.digit)
      .join("");
  }

  function loadProgress() {
    // Intencionalmente no se carga de localStorage: cada recarga resetea todo.
  }

  function saveProgress() {
    // Intencionalmente no se persiste en localStorage: cada recarga resetea todo.
  }

  function launchConfetti(durationMs = 2400) {
    const canvas = $("#confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#0B57D0", "#00C2FF", "#FFB800", "#16A34A", "#FFFFFF"];
    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.4,
      r: 4 + Math.random() * 6,
      vx: -3 + Math.random() * 6,
      vy: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: -0.15 + Math.random() * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const start = performance.now();
    function frame(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r);
        ctx.restore();
      });
      if (now - start < durationMs) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(frame);
  }

  // ----- Navegación -----
  let activeView = "hub";

  function showView(viewName) {
    activeView = viewName;
    $$(".view").forEach((v) => v.classList.remove("active"));
    $(`#view-${viewName}`).classList.add("active");
    $("#btn-back-hub").hidden = viewName === "hub";
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (viewName === "hub") renderHub();
  }

  function markGameSolved(gameKey) {
    if (!state.solved[gameKey]) {
      state.solved[gameKey] = true;
      saveProgress();
      launchConfetti(1800);
    }
    const allDone = state.solved.wordle && state.solved.connections && state.solved.strands;
    if (allDone && !state.celebratedAll) {
      state.celebratedAll = true;
      saveProgress();
      setTimeout(() => launchConfetti(3200), 300);
    }
    renderHub();
  }

  // ----- HUB -----
  function initHub() {
    const params = new URLSearchParams(window.location.search);
    const paramPlayer = params.get("p");
    if (paramPlayer && getPlayerById(paramPlayer)) {
      state.playerId = getPlayerById(paramPlayer).id;
    }

    loadProgress();

    // Llenar selector de jugadores
    const select = $("#player-select");
    CFG.team.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      select.appendChild(opt);
    });

    function lockPlayerSelect() {
      select.disabled = true;
    }

    if (state.playerId) {
      select.value = state.playerId;
      lockPlayerSelect();
    }

    select.addEventListener("change", () => {
      if (!select.value || state.playerId) return;
      state.playerId = select.value;
      lockPlayerSelect();
      pickWordleForPlayer();
      pickConnectionsForPlayer();
      renderHub();
    });

    $("#desc-wordle").textContent = CFG.wordle.description;
    $("#desc-connections").textContent = CFG.connections.description;
    $("#desc-strands").textContent = CFG.strands.description;

    // Botón lamparita (pista aleatoria)
    const hintBtn = $("#btn-hint-toggle");
    const hintEl = $("#vault-hint");
    hintBtn.addEventListener("click", () => {
      const isHidden = hintEl.hidden;
      if (isHidden && Array.isArray(CFG.prize.hints) && CFG.prize.hints.length > 0) {
        const pick = CFG.prize.hints[Math.floor(Math.random() * CFG.prize.hints.length)];
        const note = document.createElement("strong");
        note.className = "hint-team-note";
        note.textContent = CFG.prize.teamNote || "";
        hintEl.replaceChildren(`Pista: ${pick}`, note);
      }
      hintEl.hidden = !isHidden;
      hintBtn.setAttribute("aria-expanded", String(isHidden));
    });

    // Cerrar modal de premio
    const closeModal = () => ($("#prize-modal").hidden = true);
    $("#btn-close-modal").addEventListener("click", closeModal);
    $("#prize-modal").addEventListener("click", (e) => {
      if (e.target.id === "prize-modal") closeModal();
    });

    $$("[data-open-game]").forEach((btn) => {
      btn.addEventListener("click", () => showView(btn.dataset.openGame));
    });
    $("#btn-back-hub").addEventListener("click", () => showView("hub"));
    $("#btn-home-logo").addEventListener("click", () => showView("hub"));

    // Bóveda del premio
    $("#vault-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = $("#vault-input").value.replace(/\s+/g, "");
      const expected = getExpectedCode();
      const feedback = $("#vault-feedback");

      if (entered === expected) {
        state.prizeUnlocked = true;
        saveProgress();
        feedback.textContent = "¡Código correcto! Premio desbloqueado.";
        feedback.style.color = "#bbf7d0";
        renderPrize();
        launchConfetti(3400);
      } else {
        feedback.textContent = "Ese código todavía no coincide. Probá tocar la 💡 para ver la pista.";
        feedback.style.color = "#fee2e2";
      }
    });

    renderHub();
    renderPrize();
  }

  function renderPrize() {
    if (!state.prizeUnlocked) return;
    const isLean = state.playerId === "leandro";
    const isJarri = state.playerId === "jarrison";

    $("#modal-giftcard").hidden = isLean;
    $("#modal-tree-celebration").hidden = !isLean;
    $("#modal-prize-title").textContent = isLean ? CFG.prize.leandroTitle : CFG.prize.title;

    let msg = isLean ? CFG.prize.leandroMessage : CFG.prize.message;
    if (isJarri && CFG.prize.jarriExtra) {
      msg = `${msg} ${CFG.prize.jarriExtra}`;
    }
    $("#modal-prize-message").textContent = msg;
    $("#prize-modal").hidden = false;
  }

  function renderHub() {
    const player = getPlayerById(state.playerId);
    const solvedCount = Object.values(state.solved).filter(Boolean).length;

    ["wordle", "connections", "strands"].forEach((key) => {
      const tile = document.querySelector(`.mission-tile[data-open-game="${key}"]`);
      const arrow = $(`#arrow-${key}`);
      if (!tile || !arrow) return;
      if (state.solved[key]) {
        tile.classList.add("done");
        arrow.textContent = "✓";
      } else {
        tile.classList.remove("done");
        arrow.textContent = "↗";
      }
    });

    const banner = $("#secret-digit-banner");
    const box = $("#digit-box");
    const title = $("#digit-title");
    const desc = $("#digit-desc");

    if (solvedCount === 3) {
      banner.classList.remove("locked");
      banner.classList.add("unlocked");
      if (player) {
        box.textContent = player.digit;
        title.textContent = `¡Felicitaciones, ${player.name}! Tu número es el ${player.digit}`;
        desc.textContent = "Compartilo con el equipo y juntos descubran el código secreto.";
      } else {
        box.textContent = "★";
        title.textContent = "¡Completaste los 3 juegos!";
        desc.textContent = "Elegí tu nombre arriba para ver tu número secreto.";
      }
    } else {
      banner.classList.add("locked");
      banner.classList.remove("unlocked");
      box.textContent = "?";
      title.textContent = "Tu número secreto está bloqueado";
      desc.textContent = `Te faltan ${3 - solvedCount} juego${3 - solvedCount === 1 ? "" : "s"} para revelarlo.`;
    }
  }

  // ----- JUEGO 1: WORDLE -----
  const wordleState = {
    solution: CFG.wordle.solution.toUpperCase(),
    hint: "",
    maxAttempts: CFG.wordle.maxAttempts,
    guesses: [],
    current: "",
    done: false,
    keyColors: {}
  };

  function pickWordleForPlayer(avoidWord = null) {
    const bank = Array.isArray(CFG.wordle.words) ? CFG.wordle.words : [];
    const pid = state.playerId ? state.playerId.toLowerCase() : null;

    const eligible = bank.filter((entry) => {
      if (entry.only && entry.only.length > 0) {
        return pid && entry.only.includes(pid);
      }
      if (entry.exclude && entry.exclude.length > 0) {
        return !pid || !entry.exclude.includes(pid);
      }
      return true;
    });

    const pool = eligible.length > 0 ? eligible : bank;
    if (pool.length === 0) return;

    // Al reintentar, evitar repetir la palabra que se acaba de mostrar
    const fresh = pool.filter((entry) => entry.word.toUpperCase() !== avoidWord);
    const options = fresh.length > 0 ? fresh : pool;
    const chosen = options[Math.floor(Math.random() * options.length)];
    wordleState.solution = chosen.word.toUpperCase();
    wordleState.hint = chosen.hint || "";
    wordleState.guesses = [];
    wordleState.current = "";
    wordleState.done = false;
    wordleState.keyColors = {};

    const hintPill = $("#wordle-hint-pill");
    if (hintPill) {
      setClue(hintPill, "Pista", wordleState.hint);
      hintPill.hidden = !wordleState.hint;
    }

    $("#btn-wordle-retry").hidden = true;
    setWordleMsg("");
    renderWordleBoard();
    renderWordleKeyboard();
  }

  // Palabras aceptadas: diccionario (palabras.js) + palabras clave de config.js
  const wordleKeyWords = new Set(
    [CFG.wordle.solution, ...(CFG.wordle.words || []).map((entry) => entry.word)].map((w) =>
      w.toUpperCase()
    )
  );

  function isValidWord(word) {
    if (!window.DASH_WORDS) return true; // si no cargó el diccionario, no bloquear el juego
    return wordleKeyWords.has(word) || window.DASH_WORDS.has(word);
  }

  const KB_ROWS = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "⌫"]
  ];

  function initWordle() {
    pickWordleForPlayer();
    $("#btn-wordle-retry").addEventListener("click", () => pickWordleForPlayer(wordleState.solution));

    window.addEventListener("keydown", (e) => {
      if (activeView !== "wordle" || wordleState.done) return;
      // Evita que Enter también "clickee" la última tecla tocada en pantalla
      if (e.key === "Enter" && e.target.closest?.(".kb-key")) e.preventDefault();
      if (e.key === "Enter") handleWordleKey("ENTER");
      else if (e.key === "Backspace") handleWordleKey("⌫");
      else if (/^[a-zA-ZñÑ]$/.test(e.key)) handleWordleKey(e.key.toUpperCase());
    });
  }

  function setWordleMsg(text, type = "") {
    const el = $("#wordle-message");
    el.textContent = text;
    el.className = `toast-inline ${type}`;
  }

  function evaluateGuess(guess, solution) {
    const res = Array(guess.length).fill("absent");
    const counts = {};
    for (const ch of solution) counts[ch] = (counts[ch] || 0) + 1;

    for (let i = 0; i < guess.length; i++) {
      if (guess[i] === solution[i]) {
        res[i] = "correct";
        counts[guess[i]]--;
      }
    }
    for (let i = 0; i < guess.length; i++) {
      if (res[i] === "absent" && counts[guess[i]] > 0) {
        res[i] = "present";
        counts[guess[i]]--;
      }
    }
    return res;
  }

  function handleWordleKey(key) {
    if (wordleState.done) return;
    setWordleMsg("");

    if (key === "⌫") {
      wordleState.current = wordleState.current.slice(0, -1);
      renderWordleBoard();
      return;
    }

    if (key === "ENTER") {
      if (wordleState.current.length !== wordleState.solution.length) {
        setWordleMsg("Necesitás 5 letras.", "error");
        return;
      }
      const guess = wordleState.current;
      if (!isValidWord(guess)) {
        setWordleMsg(`"${guess}" no está en el diccionario. Probá con otra palabra.`, "error");
        $("#wordle-board").children[wordleState.guesses.length].classList.add("invalid");
        return;
      }
      const evalRes = evaluateGuess(guess, wordleState.solution);
      wordleState.guesses.push({ word: guess, eval: evalRes });

      for (let i = 0; i < guess.length; i++) {
        const ch = guess[i];
        const status = evalRes[i];
        const prev = wordleState.keyColors[ch];
        if (prev === "correct") continue;
        if (prev === "present" && status === "absent") continue;
        wordleState.keyColors[ch] = status;
      }

      wordleState.current = "";
      renderWordleBoard();
      renderWordleKeyboard();

      if (guess === wordleState.solution) {
        wordleState.done = true;
        setWordleMsg("🎉 ¡Excelente! Adivinaste la palabra.", "success");
        markGameSolved("wordle");
      } else if (wordleState.guesses.length >= wordleState.maxAttempts) {
        wordleState.done = true;
        setWordleMsg(`La palabra era ${wordleState.solution}. ¡Reintentá con otra!`, "error");
        $("#btn-wordle-retry").hidden = false;
      }
      return;
    }

    if (wordleState.current.length < wordleState.solution.length) {
      wordleState.current += key;
      renderWordleBoard();
    }
  }

  function renderWordleBoard() {
    const board = $("#wordle-board");
    board.innerHTML = "";
    for (let r = 0; r < wordleState.maxAttempts; r++) {
      const row = document.createElement("div");
      row.className = "wordle-row";
      const submitted = wordleState.guesses[r];
      const isCurrent = r === wordleState.guesses.length && !wordleState.done;

      for (let c = 0; c < wordleState.solution.length; c++) {
        const tile = document.createElement("div");
        tile.className = "wordle-tile";
        if (submitted) {
          tile.textContent = submitted.word[c];
          tile.classList.add(submitted.eval[c]);
        } else if (isCurrent && wordleState.current[c]) {
          tile.textContent = wordleState.current[c];
          tile.classList.add("filled");
        }
        row.appendChild(tile);
      }
      board.appendChild(row);
    }
  }

  function renderWordleKeyboard() {
    const kb = $("#wordle-keyboard");
    kb.innerHTML = "";
    KB_ROWS.forEach((rowKeys) => {
      const row = document.createElement("div");
      row.className = "kb-row";
      rowKeys.forEach((k) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kb-key";
        if (k === "ENTER" || k === "⌫") btn.classList.add("wide");
        if (wordleState.keyColors[k]) btn.classList.add(wordleState.keyColors[k]);
        btn.textContent = k;
        btn.addEventListener("click", () => handleWordleKey(k));
        row.appendChild(btn);
      });
      kb.appendChild(row);
    });
  }

  // ----- JUEGO 2: CONNECTIONS -----
  const connState = {
    activeGroups: [],
    remainingWords: [],
    selected: [],
    solvedGroups: [],
    mistakesLeft: CFG.connections.maxMistakes
  };

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickConnectionsForPlayer() {
    const allGroups = Array.isArray(CFG.connections.groups) ? CFG.connections.groups : [];
    const pid = state.playerId ? state.playerId.toLowerCase() : null;

    const eligible = allGroups.filter((g) => {
      if (g.only && g.only.length > 0) {
        return pid && g.only.includes(pid);
      }
      if (g.exclude && g.exclude.length > 0) {
        return !pid || !g.exclude.includes(pid);
      }
      return true;
    });

    const pool = eligible.length >= 4 ? eligible : allGroups;
    connState.activeGroups = shuffle(pool).slice(0, 4);
    resetConnections();
  }

  // Vuelve a empezar con las mismas 4 categorías
  function resetConnections() {
    connState.remainingWords = shuffle(
      connState.activeGroups.flatMap((g) => g.words)
    );
    connState.selected = [];
    connState.solvedGroups = [];
    connState.mistakesLeft = CFG.connections.maxMistakes;
    setConnMsg("");
    renderConnections();
  }

  function initConnections() {
    $("#btn-conn-shuffle").addEventListener("click", () => {
      connState.remainingWords = shuffle(connState.remainingWords);
      renderConnections();
    });

    $("#btn-conn-deselect").addEventListener("click", () => {
      connState.selected = [];
      renderConnections();
    });

    $("#btn-conn-submit").addEventListener("click", submitConnections);
    $("#btn-conn-retry").addEventListener("click", resetConnections);
    pickConnectionsForPlayer();
  }

  function setConnMsg(text, type = "") {
    const el = $("#connections-message");
    el.textContent = text;
    el.className = `toast-inline ${type}`;
  }

  function submitConnections() {
    if (connState.selected.length !== 4 || connState.mistakesLeft === 0) return;
    const match = connState.activeGroups.find((g) =>
      g.words.every((w) => connState.selected.includes(w))
    );

    if (match) {
      connState.solvedGroups.push(match);
      connState.remainingWords = connState.remainingWords.filter(
        (w) => !match.words.includes(w)
      );
      connState.selected = [];
      setConnMsg(`✓ ¡Bien! ${match.category}`, "success");
      renderConnections();

      if (connState.solvedGroups.length === connState.activeGroups.length) {
        setConnMsg("🎉 ¡Completaste las 4 categorías!", "success");
        markGameSolved("connections");
      }
    } else {
      const oneAway = connState.activeGroups.some(
        (g) => g.words.filter((w) => connState.selected.includes(w)).length === 3
      );
      connState.mistakesLeft = Math.max(0, connState.mistakesLeft - 1);
      if (connState.mistakesLeft === 0) {
        connState.selected = [];
        setConnMsg("Te quedaste sin intentos. ¡Reintentá!", "error");
      } else {
        setConnMsg(oneAway ? "¡Casi! Estás a una palabra..." : "No coinciden. Probá otra combinación.", "error");
      }
      renderConnections();
    }
  }

  function renderConnections() {
    const lost = connState.mistakesLeft === 0;
    const solvedEl = $("#connections-solved");
    solvedEl.innerHTML = "";
    connState.solvedGroups.forEach((g) => {
      const div = document.createElement("div");
      div.className = "conn-banner";
      div.style.background = g.color;
      div.style.color = g.textColor;
      div.innerHTML = `<strong>${g.category}</strong><span>${g.words.join(" • ")}</span>`;
      solvedEl.appendChild(div);
    });

    const grid = $("#connections-grid");
    grid.innerHTML = "";
    connState.remainingWords.forEach((word) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "conn-tile";
      if (connState.selected.includes(word)) btn.classList.add("selected");
      btn.textContent = word;
      btn.disabled = lost;
      btn.addEventListener("click", () => {
        if (connState.selected.includes(word)) {
          connState.selected = connState.selected.filter((w) => w !== word);
        } else if (connState.selected.length < 4) {
          connState.selected.push(word);
        }
        renderConnections();
      });
      grid.appendChild(btn);
    });

    const dots = $("#mistakes-dots");
    dots.innerHTML = "";
    for (let i = 0; i < CFG.connections.maxMistakes; i++) {
      const dot = document.createElement("span");
      dot.className = "mistake-dot" + (i >= connState.mistakesLeft ? " used" : "");
      dots.appendChild(dot);
    }

    $("#btn-conn-submit").disabled = connState.selected.length !== 4;
    ["shuffle", "deselect", "submit"].forEach((name) => {
      $(`#btn-conn-${name}`).hidden = lost;
    });
    $("#btn-conn-retry").hidden = !lost;
  }

  // ----- JUEGO 3: STRANDS (estilo NYT, 6x8 con drag + pistas) -----
  const strandsState = {
    grid: CFG.strands.grid,
    solutions: CFG.strands.solutions || [],
    foundWords: new Set(),
    foundPaths: [], // [{ word, isSpangram, path: [{r,c}] }]
    foundCells: new Map(), // "r,c" -> "found" | "spangram"
    selectedCells: [],
    wrongCells: new Set(),
    isDragging: false,
    failCount: 0,
    round: 0,
    activeHintWord: null,
    activeHintCells: new Set() // "r,c" de todas las letras de la palabra
  };

  function keyOf(r, c) {
    return `${r},${c}`;
  }

  function isAdjacent(a, b) {
    return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1 && !(a.r === b.r && a.c === b.c);
  }

  function validateStrandsConfig() {
    const rows = strandsState.grid.length;
    const cols = strandsState.grid[0]?.length || 0;
    const used = new Set();
    const diagonals = new Map(); // cuadrado de 2x2 -> dirección de la diagonal usada
    let ok = true;

    for (const sol of strandsState.solutions) {
      let spelled = "";
      for (let i = 0; i < sol.path.length; i++) {
        const [r, c] = sol.path[i];
        const k = keyOf(r, c);
        if (used.has(k)) {
          console.error(`[Strands] Celda repetida ${k} en ${sol.word}`);
          ok = false;
        }
        used.add(k);
        spelled += strandsState.grid[r][c];
        if (i > 0) {
          const [pr, pc] = sol.path[i - 1];
          if (!isAdjacent({ r: pr, c: pc }, { r, c })) {
            console.error(`[Strands] Salto no adyacente en ${sol.word} paso ${i}`);
            ok = false;
          }
          if (pr !== r && pc !== c) {
            const square = keyOf(Math.min(pr, r), Math.min(pc, c));
            const dir = (r - pr) * (c - pc);
            if (diagonals.has(square) && diagonals.get(square) !== dir) {
              console.error(`[Strands] Líneas cruzadas en ${sol.word} paso ${i}`);
              ok = false;
            }
            diagonals.set(square, dir);
          }
        }
      }
      if (spelled !== sol.word) {
        console.error(`[Strands] ${sol.word} deletrea "${spelled}"`);
        ok = false;
      }
      if (sol.isSpangram) {
        const rs = sol.path.map((p) => p[0]);
        const cs = sol.path.map((p) => p[1]);
        const topBottom = rs.includes(0) && rs.includes(rows - 1);
        const leftRight = cs.includes(0) && cs.includes(cols - 1);
        if (!topBottom && !leftRight) {
          console.error(`[Strands] Spangram ${sol.word} no toca bordes opuestos`);
          ok = false;
        }
      }
    }
    if (used.size !== rows * cols) {
      console.error(`[Strands] Celdas cubiertas ${used.size} / ${rows * cols}`);
      ok = false;
    }
    return ok;
  }

  function setStrandsMsg(text, type = "") {
    const el = $("#strands-message");
    el.textContent = text;
    el.className = `toast-inline ${type}`;
  }

  function grantNextHintIfNeeded() {
    if (strandsState.activeHintWord || strandsState.failCount < 3) return;
    const remainingNormals = strandsState.solutions.filter(
      (s) => !s.isSpangram && !strandsState.foundWords.has(s.word)
    );
    const remainingSpangram = strandsState.solutions.filter(
      (s) => s.isSpangram && !strandsState.foundWords.has(s.word)
    );
    const next =
      remainingNormals[Math.floor(Math.random() * remainingNormals.length)] || remainingSpangram[0];
    if (!next) return;

    strandsState.activeHintWord = next.word;
    strandsState.activeHintCells = new Set(next.path.map(([r, c]) => keyOf(r, c)));
    strandsState.failCount = 0;
    setStrandsMsg("¡Pista! Las letras que brillan forman una palabra.", "success");
    renderStrandsHintBar();
    renderStrands();
  }

  function renderStrandsHintBar() {
    const dots = $$("#strands-hint-dots .hint-dot");
    dots.forEach((d, idx) => {
      d.classList.toggle("filled", idx < strandsState.failCount);
    });
    const label = $("#strands-hint-label");
    if (!label) return;
    if (strandsState.activeHintWord) {
      label.textContent = "Pista activa en la grilla";
    } else {
      const rem = Math.max(0, 3 - strandsState.failCount);
      label.textContent = rem === 0 ? "¡Pista lista!" : `Pista en: ${rem} intento${rem === 1 ? "" : "s"}`;
    }
  }

  function getCellCenterRelative(r, c) {
    const wrap = $("#strands-board-wrap");
    const cell = document.querySelector(`.strand-cell[data-r="${r}"][data-c="${c}"]`);
    if (!wrap || !cell) return null;
    const wr = wrap.getBoundingClientRect();
    const cr = cell.getBoundingClientRect();
    return {
      x: cr.left - wr.left + cr.width / 2,
      y: cr.top - wr.top + cr.height / 2
    };
  }

  function renderStrandsLines() {
    const svg = $("#strands-svg");
    if (!svg) return;
    svg.innerHTML = "";

    const drawPath = (cells, color, opacity = 1) => {
      if (cells.length < 2) return;
      const pts = cells
        .map((p) => getCellCenterRelative(p.r, p.c))
        .filter(Boolean)
        .map((pt) => `${pt.x},${pt.y}`)
        .join(" ");
      if (!pts) return;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      line.setAttribute("points", pts);
      line.setAttribute("fill", "none");
      line.setAttribute("stroke", color);
      line.setAttribute("stroke-width", "12");
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute("stroke-linejoin", "round");
      line.setAttribute("opacity", String(opacity));
      svg.appendChild(line);
    };

    strandsState.foundPaths.forEach((fp) => {
      drawPath(fp.path, fp.isSpangram ? "#ffd166" : "#b6e3ff", 0.92);
    });

    if (strandsState.selectedCells.length >= 2) {
      drawPath(strandsState.selectedCells, "#d9e6f2", 0.9);
    }
  }

  function findCellAtPoint(clientX, clientY) {
    const cells = $$(".strand-cell");
    for (const el of cells) {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const radius = Math.min(rect.width, rect.height) * 0.42;
      const dist = Math.hypot(clientX - cx, clientY - cy);
      if (dist <= radius) {
        return { r: Number(el.dataset.r), c: Number(el.dataset.c) };
      }
    }
    return null;
  }

  function handlePointerStep(r, c) {
    if (strandsState.foundCells.has(keyOf(r, c))) return;
    const sel = strandsState.selectedCells;
    const last = sel[sel.length - 1];
    const prev = sel[sel.length - 2];

    if (last && last.r === r && last.c === c) return;

    // Retroceso a la penúltima letra
    if (prev && prev.r === r && prev.c === c) {
      sel.pop();
      renderStrands();
      return;
    }

    if (sel.some((p) => p.r === r && p.c === c)) return;
    if (last && !isAdjacent(last, { r, c })) return;

    sel.push({ r, c });
    renderStrands();
  }

  function finalizeStrandsSelection() {
    if (!strandsState.isDragging) return;
    strandsState.isDragging = false;

    const sel = [...strandsState.selectedCells];
    strandsState.selectedCells = [];

    if (sel.length < 3) {
      renderStrands();
      return;
    }

    const formed = sel.map((p) => strandsState.grid[p.r][p.c]).join("").toUpperCase();

    if (strandsState.foundWords.has(formed)) {
      renderStrands();
      return;
    }

    const match = strandsState.solutions.find((s) => s.word === formed);
    // Cada letra pertenece a una sola palabra: tiene que ser el camino de la solución
    if (match && !sel.every((p, i) => p.r === match.path[i][0] && p.c === match.path[i][1])) {
      setStrandsMsg(`${match.word} está, pero con otras letras.`, "error");
      renderStrands();
      return;
    }

    if (match) {
      strandsState.foundWords.add(match.word);
      const kind = match.isSpangram ? "spangram" : "found";
      sel.forEach((p) => strandsState.foundCells.set(keyOf(p.r, p.c), kind));
      strandsState.foundPaths.push({ word: match.word, isSpangram: match.isSpangram, path: sel });

      if (strandsState.activeHintWord === match.word) {
        strandsState.activeHintWord = null;
        strandsState.activeHintCells = new Set();
      }

      if (match.isSpangram) {
        setStrandsMsg("⭐ ¡Encontraste el spangram!", "success");
      } else {
        setStrandsMsg(`✓ ¡${match.word}!`, "success");
      }

      renderStrands();
      renderStrandsHintBar();

      if (strandsState.foundWords.size === strandsState.solutions.length) {
        setStrandsMsg("🎉 ¡Encontraste todas las palabras!", "success");
        markGameSolved("strands");
      } else if (strandsState.failCount >= 3) {
        grantNextHintIfNeeded();
      }
      return;
    }

    // Palabra inválida (>= 3 letras): flash gris + contar intento fallido
    strandsState.wrongCells = new Set(sel.map((p) => keyOf(p.r, p.c)));
    if (strandsState.failCount < 3) strandsState.failCount += 1;
    setStrandsMsg(`"${formed}" no es una palabra del tema.`, "error");
    renderStrands();
    renderStrandsHintBar();

    const round = strandsState.round;
    setTimeout(() => {
      if (round !== strandsState.round) return; // se reinició mientras tanto
      strandsState.wrongCells.clear();
      renderStrands();
      if (!strandsState.activeHintWord && strandsState.failCount >= 3) {
        grantNextHintIfNeeded();
      }
    }, 360);
  }

  function resetStrands() {
    strandsState.round += 1;
    strandsState.foundWords.clear();
    strandsState.foundPaths = [];
    strandsState.foundCells.clear();
    strandsState.selectedCells = [];
    strandsState.wrongCells.clear();
    strandsState.isDragging = false;
    strandsState.failCount = 0;
    strandsState.activeHintWord = null;
    strandsState.activeHintCells = new Set();
    setStrandsMsg("");
    renderStrands();
    renderStrandsHintBar();
  }

  function initStrands() {
    validateStrandsConfig();
    setClue($("#strands-theme"), "Tema", CFG.strands.theme);
    $("#btn-strands-retry").addEventListener("click", resetStrands);
    $("#strands-hint").textContent = CFG.strands.hintText;
    $("#strands-total").textContent = strandsState.solutions.length;

    const wrap = $("#strands-board-wrap");
    wrap.addEventListener("pointerdown", (e) => {
      const pos = findCellAtPoint(e.clientX, e.clientY);
      if (!pos || strandsState.foundCells.has(keyOf(pos.r, pos.c))) return;
      e.preventDefault();
      strandsState.isDragging = true;
      strandsState.selectedCells = [pos];
      setStrandsMsg("");
      renderStrands();
      if (wrap.setPointerCapture) wrap.setPointerCapture(e.pointerId);
    });

    wrap.addEventListener("pointermove", (e) => {
      if (!strandsState.isDragging) return;
      e.preventDefault();
      const pos = findCellAtPoint(e.clientX, e.clientY);
      if (pos) handlePointerStep(pos.r, pos.c);
    });

    wrap.addEventListener("pointerup", finalizeStrandsSelection);
    wrap.addEventListener("pointercancel", finalizeStrandsSelection);
    window.addEventListener("resize", renderStrandsLines);

    renderStrands();
    renderStrandsHintBar();
  }

  function renderStrands() {
    const currentWord = strandsState.selectedCells
      .map((p) => strandsState.grid[p.r][p.c])
      .join("");
    $("#strands-current").textContent = currentWord;
    $("#strands-count").textContent = strandsState.foundWords.size;

    const gridEl = $("#strands-grid");
    gridEl.innerHTML = "";
    strandsState.grid.forEach((row, r) => {
      row.forEach((letter, c) => {
        const div = document.createElement("div");
        div.className = "strand-cell";
        div.dataset.r = String(r);
        div.dataset.c = String(c);
        const k = keyOf(r, c);

        const foundKind = strandsState.foundCells.get(k);
        if (foundKind === "spangram") div.classList.add("spangram");
        else if (foundKind === "found") div.classList.add("found");

        if (strandsState.wrongCells.has(k)) div.classList.add("wrong");
        if (strandsState.selectedCells.some((p) => p.r === r && p.c === c)) {
          div.classList.add("selected");
        }
        if (strandsState.activeHintCells.has(k) && !foundKind) {
          div.classList.add("hint-pulse");
        }

        div.textContent = letter;
        gridEl.appendChild(div);
      });
    });

    requestAnimationFrame(renderStrandsLines);
  }

  // ----- Inicializar todo -----
  initHub();
  initWordle();
  initConnections();
  initStrands();
})();
