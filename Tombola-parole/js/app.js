const AGE_FILES = {
  "3-4": "data/parole_3_4.json",
  "5-6": "data/parole_5_6.json",
  "7+": "data/parole_7_plus.json"
};

let currentAge = "5-6";
let wordCache = {};
let cardWords = [];
let letterBag = [];
let currentLetter = null;
let errors = 0;
let completedWordsCount = 0;

// Variabili per il timer opzionale
let timerSeconds = 0;
let timerInterval = null;
let timerRemainingMs = 0;

const cardEl = document.getElementById("bingo-card");
const currentLetterEl = document.getElementById("current-letter");
const drawnListEl = document.getElementById("drawn-list");
const wordsCountEl = document.getElementById("words-count");
const errorCountEl = document.getElementById("error-count");
const milestoneBadgeEl = document.getElementById("milestone-badge");
const btnDraw = document.getElementById("btn-draw");
const btnRepeat = document.getElementById("btn-repeat");
const timerSelectEl = document.getElementById("timer-select");
const timerBarWrapEl = document.getElementById("timer-bar-wrap");
const timerBarFillEl = document.getElementById("timer-bar-fill");
const toastEl = document.getElementById("toast");

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "it-IT";
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.add("hidden"), 2200);
}

function stopDrawTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerBarWrapEl.classList.add("hidden");
  timerBarFillEl.style.width = "100%";
}

function startDrawTimer() {
  stopDrawTimer();
  if (timerSeconds <= 0 || !letterBag.length || completedWordsCount === 5) return;

  const totalMs = timerSeconds * 1000;
  timerRemainingMs = totalMs;
  timerBarWrapEl.classList.remove("hidden");
  timerBarFillEl.style.width = "100%";

  timerInterval = setInterval(() => {
    timerRemainingMs -= 100;
    const pct = Math.max(0, (timerRemainingMs / totalMs) * 100);
    timerBarFillEl.style.width = pct + "%";

    if (timerRemainingMs <= 0) {
      stopDrawTimer();
      drawNextLetter();
    }
  }, 100);
}

async function loadWordsForAge(age) {
  if (wordCache[age]) return wordCache[age];
  const res = await fetch(AGE_FILES[age], { cache: "no-store" });
  if (!res.ok) throw new Error(`Impossibile caricare ${AGE_FILES[age]}`);
  const data = await res.json();
  wordCache[age] = data;
  return data;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function startNewGame() {
  stopDrawTimer();
  try {
    const pool = await loadWordsForAge(currentAge);
    const selected = shuffle(pool).slice(0, 5);

    cardWords = selected.map((item, idx) => ({
      id: idx,
      word: item.word.toUpperCase().trim(),
      image: item.image || "images/default.svg",
      letters: item.word.toUpperCase().trim().split("").map((ch, lIdx) => ({
        char: ch,
        index: lIdx,
        matched: false
      })),
      completed: false
    }));

    const uniqueLetters = new Set();
    cardWords.forEach(w => w.letters.forEach(l => uniqueLetters.add(l.char)));
    const extraAlphabet = "ABCDEFGHILMNOPQRSTUVZ".split("").filter(l => !uniqueLetters.has(l));
    const distractors = shuffle(extraAlphabet).slice(0, 5);

    letterBag = shuffle([...uniqueLetters, ...distractors]);
    currentLetter = null;
    errors = 0;
    completedWordsCount = 0;

    currentLetterEl.textContent = "-";
    drawnListEl.innerHTML = "";
    wordsCountEl.textContent = "0/5";
    errorCountEl.textContent = "0";
    milestoneBadgeEl.textContent = "Pronti!";
    btnRepeat.disabled = true;

    renderCard();
  } catch (err) {
    showToast("Errore nel caricamento delle parole.");
    console.error(err);
  }
}

function renderCard() {
  cardEl.innerHTML = "";
  const hideLetters = currentAge === "7+";

  cardWords.forEach(wordObj => {
    const row = document.createElement("div");
    row.className = "word-row" + (wordObj.completed ? " completed" : "");

    const imgBtn = document.createElement("button");
    imgBtn.className = "word-img-btn";
    imgBtn.title = "Ascolta la parola";
    const img = document.createElement("img");
    img.src = wordObj.image;
    img.alt = wordObj.word;
    img.onerror = () => {
      img.onerror = null;
      img.src = "images/default.svg";
    };
    imgBtn.appendChild(img);
    imgBtn.addEventListener("click", () => speak(wordObj.word.toLowerCase()));

    const tilesWrap = document.createElement("div");
    tilesWrap.className = "tiles-wrap";

    wordObj.letters.forEach(letterObj => {
      const tile = document.createElement("button");
      tile.className = "letter-tile";
      if (letterObj.matched) {
        tile.classList.add("matched");
        tile.textContent = letterObj.char;
      } else if (hideLetters) {
        tile.classList.add("hidden-mode");
        tile.textContent = "?";
      } else {
        tile.textContent = letterObj.char;
      }

      tile.addEventListener("click", () => handleTileClick(wordObj, letterObj, tile));
      tilesWrap.appendChild(tile);
    });

    row.appendChild(imgBtn);
    row.appendChild(tilesWrap);
    cardEl.appendChild(row);
  });
}

function drawNextLetter() {
  stopDrawTimer();
  if (!letterBag.length) {
    showToast("Tutte le lettere del sacchetto sono uscite!");
    return;
  }
  currentLetter = letterBag.pop();
  currentLetterEl.textContent = currentLetter;
  btnRepeat.disabled = false;

  const chip = document.createElement("span");
  chip.className = "mini-chip";
  chip.textContent = currentLetter;
  drawnListEl.appendChild(chip);

  speak(currentLetter);
  startDrawTimer();
}

function handleTileClick(wordObj, letterObj, tileEl) {
  if (!currentLetter) {
    showToast("Premi prima Pesca Lettera!");
    return;
  }
  if (letterObj.matched) return;

  if (letterObj.char === currentLetter) {
    letterObj.matched = true;
    renderCard();
    checkWordCompletion(wordObj);
  } else {
    errors++;
    errorCountEl.textContent = String(errors);
    tileEl.classList.remove("wrong");
    void tileEl.offsetWidth;
    tileEl.classList.add("wrong");
    showToast("Ops! Non è la lettera " + currentLetter);
  }
}

function checkWordCompletion(wordObj) {
  if (!wordObj.completed && wordObj.letters.every(l => l.matched)) {
    wordObj.completed = true;
    completedWordsCount++;
    wordsCountEl.textContent = `${completedWordsCount}/5`;
    renderCard();

    const milestones = {
      2: "AMBO! (2 parole)",
      3: "TERNO! (3 parole)",
      4: "QUATERNA! (4 parole)",
      5: "CINQUINA! TOMBOLA!"
    };

    if (milestones[completedWordsCount]) {
      milestoneBadgeEl.textContent = milestones[completedWordsCount];
      showToast(milestones[completedWordsCount]);
      speak(milestones[completedWordsCount]);
    } else {
      speak(wordObj.word.toLowerCase());
    }

    if (completedWordsCount === 5) {
      stopDrawTimer();
      setTimeout(showWinModal, 900);
    }
  }
}

function showWinModal() {
  let stars = "★★★";
  if (errors >= 5) stars = "★☆☆";
  else if (errors >= 2) stars = "★★☆";

  document.getElementById("stars-display").textContent = stars;
  document.getElementById("win-summary").textContent =
    `Hai completato tutte e 5 le parole (${currentAge} anni) con ${errors} ${errors === 1 ? "errore" : "errori"}!`;
  document.getElementById("win-modal").classList.remove("hidden");
}

document.querySelectorAll(".age-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".age-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentAge = btn.dataset.age;
    startNewGame();
  });
});

timerSelectEl.addEventListener("change", () => {
  timerSeconds = parseInt(timerSelectEl.value, 10) || 0;
  if (timerSeconds > 0 && currentLetter) {
    startDrawTimer();
  } else {
    stopDrawTimer();
  }
});

btnDraw.addEventListener("click", drawNextLetter);
btnRepeat.addEventListener("click", () => {
  if (currentLetter) speak(currentLetter);
});
document.getElementById("btn-new-card").addEventListener("click", startNewGame);
document.getElementById("btn-play-again").addEventListener("click", () => {
  document.getElementById("win-modal").classList.add("hidden");
  startNewGame();
});

document.getElementById("btn-help").addEventListener("click", () => {
  stopDrawTimer();
  document.getElementById("help-modal").classList.remove("hidden");
});
document.getElementById("btn-close-help").addEventListener("click", () => {
  document.getElementById("help-modal").classList.add("hidden");
  if (timerSeconds > 0 && currentLetter) startDrawTimer();
});

startNewGame();
