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
        hintEl.textContent = `Pista: ${pick}`;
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

  function pickWordleForPlayer() {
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

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    wordleState.solution = chosen.word.toUpperCase();
    wordleState.hint = chosen.hint || "";
    wordleState.guesses = [];
    wordleState.current = "";
    wordleState.done = false;
    wordleState.keyColors = {};

    const hintPill = $("#wordle-hint-pill");
    if (hintPill) {
      hintPill.textContent = wordleState.hint ? `Pista: ${wordleState.hint}` : "";
      hintPill.hidden = !wordleState.hint;
    }

    renderWordleBoard();
    renderWordleKeyboard();
  }

  const KB_ROWS = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "⌫"]
  ];

  function initWordle() {
    pickWordleForPlayer();

    window.addEventListener("keydown", (e) => {
      if (activeView !== "wordle" || wordleState.done) return;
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
        setWordleMsg(`La palabra era ${wordleState.solution}. ¡Tocá acá o recargá para reintentar!`, "error");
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

  function initConnections() {
    connState.remainingWords = shuffle(
      CFG.connections.groups.flatMap((g) => g.words)
    );

    $("#btn-conn-shuffle").addEventListener("click", () => {
      connState.remainingWords = shuffle(connState.remainingWords);
      renderConnections();
    });

    $("#btn-conn-deselect").addEventListener("click", () => {
      connState.selected = [];
      renderConnections();
    });

    $("#btn-conn-submit").addEventListener("click", submitConnections);
    renderConnections();
  }

  function setConnMsg(text, type = "") {
    const el = $("#connections-message");
    el.textContent = text;
    el.className = `toast-inline ${type}`;
  }

  function submitConnections() {
    if (connState.selected.length !== 4) return;
    const match = CFG.connections.groups.find((g) =>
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

      if (connState.solvedGroups.length === CFG.connections.groups.length) {
        setConnMsg("🎉 ¡Completaste las 4 categorías!", "success");
        markGameSolved("connections");
      }
    } else {
      const oneAway = CFG.connections.groups.some(
        (g) => g.words.filter((w) => connState.selected.includes(w)).length === 3
      );
      connState.mistakesLeft = Math.max(0, connState.mistakesLeft - 1);
      setConnMsg(oneAway ? "¡Casi! Estás a una palabra..." : "No coinciden. Probá otra combinación.", "error");
      renderConnections();
    }
  }

  function renderConnections() {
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
  }

  // ----- JUEGO 3: STRANDS -----
  const strandsState = {
    grid: CFG.strands.grid,
    targetWords: CFG.strands.words.map((w) => w.toUpperCase()),
    foundWords: [],
    foundCells: new Set(),
    selectedCells: []
  };

  function keyOf(r, c) {
    return `${r},${c}`;
  }

  function isAdjacent(a, b) {
    return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1 && !(a.r === b.r && a.c === b.c);
  }

  function initStrands() {
    $("#strands-theme").textContent = `Tema: ${CFG.strands.theme}`;
    $("#strands-hint").textContent = CFG.strands.hintText;
    $("#strands-total").textContent = strandsState.targetWords.length;

    $("#btn-strands-clear").addEventListener("click", () => {
      strandsState.selectedCells = [];
      setStrandsMsg("");
      renderStrands();
    });

    $("#btn-strands-submit").addEventListener("click", () => {
      const word = strandsState.selectedCells
        .map((pos) => strandsState.grid[pos.r][pos.c])
        .join("")
        .toUpperCase();

      if (word.length < 3) {
        setStrandsMsg("Seleccioná al menos 3 letras.", "error");
        return;
      }

      if (strandsState.foundWords.includes(word)) {
        setStrandsMsg("Ya encontraste esa palabra.", "error");
      } else if (strandsState.targetWords.includes(word)) {
        strandsState.foundWords.push(word);
        strandsState.selectedCells.forEach((pos) =>
          strandsState.foundCells.add(keyOf(pos.r, pos.c))
        );
        setStrandsMsg(`✓ ¡Encontraste ${word}!`, "success");
        if (strandsState.foundWords.length === strandsState.targetWords.length) {
          setStrandsMsg("🎉 ¡Encontraste todas las palabras!", "success");
          markGameSolved("strands");
        }
      } else {
        setStrandsMsg(`"${word}" no es una palabra del tema.`, "error");
      }

      strandsState.selectedCells = [];
      renderStrands();
    });

    renderStrands();
  }

  function setStrandsMsg(text, type = "") {
    const el = $("#strands-message");
    el.textContent = text;
    el.className = `toast-inline ${type}`;
  }

  function handleStrandCellClick(r, c) {
    const sel = strandsState.selectedCells;
    const last = sel[sel.length - 1];

    // Si toca la última celda seleccionada, la deselecciona
    if (last && last.r === r && last.c === c) {
      sel.pop();
      renderStrands();
      return;
    }

    // Si ya está en la selección actual, no repetir
    if (sel.some((p) => p.r === r && p.c === c)) return;

    // Solo permitir adyacentes si ya hay selección
    if (last && !isAdjacent(last, { r, c })) {
      setStrandsMsg("Elegí una letra adyacente.", "error");
      return;
    }

    setStrandsMsg("");
    sel.push({ r, c });
    renderStrands();
  }

  function renderStrands() {
    const currentWord = strandsState.selectedCells
      .map((p) => strandsState.grid[p.r][p.c])
      .join("");
    $("#strands-current").textContent = currentWord || "Seleccioná letras...";

    const gridEl = $("#strands-grid");
    gridEl.innerHTML = "";
    strandsState.grid.forEach((row, r) => {
      row.forEach((letter, c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "strand-cell";
        const k = keyOf(r, c);
        if (strandsState.foundCells.has(k)) btn.classList.add("found");
        if (strandsState.selectedCells.some((p) => p.r === r && p.c === c)) {
          btn.classList.add("selected");
        }
        btn.textContent = letter;
        btn.addEventListener("click", () => handleStrandCellClick(r, c));
        gridEl.appendChild(btn);
      });
    });

    $("#strands-count").textContent = strandsState.foundWords.length;
    const listEl = $("#strands-list");
    listEl.innerHTML = "";
    strandsState.targetWords.forEach((w) => {
      const li = document.createElement("li");
      const found = strandsState.foundWords.includes(w);
      li.className = found ? "found" : "";
      li.textContent = found ? `✓ ${w}` : `${"• ".repeat(w.length).trim()}`;
      listEl.appendChild(li);
    });
  }

  // ----- Inicializar todo -----
  initHub();
  initWordle();
  initConnections();
  initStrands();
})();
