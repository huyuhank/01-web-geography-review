(function () {
  "use strict";

  const BANK = Array.isArray(QUESTION_BANK) ? QUESTION_BANK : [];
  const UNREADABLE = Array.isArray(UNREADABLE_QUESTIONS) ? UNREADABLE_QUESTIONS : [];
  const STORAGE_KEY = "g11-geography-review-state-v2";
  const TODAY = new Date().toISOString().slice(0, 10);

  const unitTitles = {
    1: "地理技能",
    2: "世界地理基础",
    3: "自然地理",
    4: "人文地理",
    5: "北非、西南亚与中亚",
    6: "撒哈拉以南非洲",
    7: "南亚",
    8: "不考",
    9: "东南亚与东亚",
    10: "澳大利亚、大洋洲与南极洲"
  };

  const els = {
    totalCount: byId("totalCount"),
    todayReviewed: byId("todayReviewed"),
    accuracyRate: byId("accuracyRate"),
    wrongCount: byId("wrongCount"),
    headerWrongCount: byId("headerWrongCount"),
    xpCount: byId("xpCount"),
    streakCount: byId("streakCount"),
    unitGrid: byId("unitGrid"),
    unitFilter: byId("unitFilter"),
    modeSelect: byId("modeSelect"),
    typeFilter: byId("typeFilter"),
    shuffleBtn: byId("shuffleBtn"),
    wrongOnlyBtn: byId("wrongOnlyBtn"),
    bankProgress: byId("bankProgress"),
    todayProgress: byId("todayProgress"),
    accuracyProgress: byId("accuracyProgress"),
    wrongProgress: byId("wrongProgress"),
    grindStatus: byId("grindStatus"),
    accuracyStatus: byId("accuracyStatus"),
    dangerStatus: byId("dangerStatus"),
    totalXpNote: byId("totalXpNote"),

    flashcardPanel: byId("flashcardPanel"),
    quizPanel: byId("quizPanel"),
    examPanel: byId("examPanel"),
    mapPanel: byId("mapPanel"),
    wrongPanel: byId("wrongPanel"),
    searchPanel: byId("searchPanel"),

    flashcard: byId("flashcard"),
    flashcardCounter: byId("flashcardCounter"),
    flashcardMeta: byId("flashcardMeta"),
    flashcardQuestion: byId("flashcardQuestion"),
    flashcardImage: byId("flashcardImage"),
    flashcardChoices: byId("flashcardChoices"),
    flashcardAnswer: byId("flashcardAnswer"),
    prevFlashcardBtn: byId("prevFlashcardBtn"),
    showAnswerBtn: byId("showAnswerBtn"),
    flashcardOrderBtns: document.querySelectorAll("[data-flashcard-order]"),
    knewBtn: byId("knewBtn"),
    missedBtn: byId("missedBtn"),
    nextFlashcardBtn: byId("nextFlashcardBtn"),

    startQuizBtn: byId("startQuizBtn"),
    quizArea: byId("quizArea"),
    examCount: byId("examCount"),
    startExamBtn: byId("startExamBtn"),
    examArea: byId("examArea"),

    mapSetSelect: byId("mapSetSelect"),
    mapCard: byId("mapCard"),
    mapMeta: byId("mapMeta"),
    mapPrompt: byId("mapPrompt"),
    mapImage: byId("mapImage"),
    mapAnswer: byId("mapAnswer"),
    showMapAnswerBtn: byId("showMapAnswerBtn"),
    mapKnownBtn: byId("mapKnownBtn"),
    mapMissedBtn: byId("mapMissedBtn"),
    nextMapBtn: byId("nextMapBtn"),
    mapList: byId("mapList"),

    clearWrongBtn: byId("clearWrongBtn"),
    wrongList: byId("wrongList"),
    searchInput: byId("searchInput"),
    searchResults: byId("searchResults"),
    unreadableList: byId("unreadableList")
  };

  const panels = {
    flashcard: els.flashcardPanel,
    quiz: els.quizPanel,
    exam: els.examPanel,
    map: els.mapPanel,
    wrong: els.wrongPanel,
    search: els.searchPanel
  };

  const state = {
    mode: "flashcard",
    unit: "all",
    type: "all",
    wrongOnly: false,
    flashcardOrder: "ordered",
    queue: [],
    currentIndex: 0,
    flashcardHistory: [],
    answerShown: false,
    mapQueue: [],
    mapIndex: 0,
    quiz: null,
    exam: null,
    stats: loadStats()
  };

  init();

  function init() {
    populateUnitFilter();
    populateMapSets();
    bindEvents();
    rebuildFlashcardQueue();
    renderAll();
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function loadStats() {
    const fallback = {
      xp: 0,
      dailyXp: 0,
      streak: 0,
      dailyReviewed: 0,
      date: TODAY,
      totalAnswered: 0,
      correctAnswered: 0,
      wrong: {},
      mastered: {}
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, fallback, parsed);
      merged.wrong = parsed.wrong || {};
      merged.mastered = parsed.mastered || {};
      if (merged.date !== TODAY) {
        merged.date = TODAY;
        merged.dailyReviewed = 0;
        merged.dailyXp = 0;
      }
      return merged;
    } catch (error) {
      return fallback;
    }
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.stats));
    } catch (error) {
      // If localStorage is blocked, the app still works for the current session.
    }
  }

  function populateUnitFilter() {
    for (let unit = 1; unit <= 10; unit += 1) {
      const option = document.createElement("option");
      option.value = String(unit);
      option.textContent = `单元 ${unit} - ${unitTitles[unit]}`;
      if (unit === 8) option.textContent += "（不考）";
      if (unit === 9 && countByUnit(unit) === 0) option.textContent += "（缺失）";
      els.unitFilter.appendChild(option);
    }
  }

  function populateMapSets() {
    const names = [...new Set(BANK.filter(q => q.type === "map_label").map(q => q.setName || "地图标签"))];
    els.mapSetSelect.innerHTML = "";
    names.forEach(name => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = displayMapSetName(name);
      els.mapSetSelect.appendChild(option);
    });
    rebuildMapQueue();
  }

  function bindEvents() {
    els.unitFilter.addEventListener("change", () => {
      state.unit = els.unitFilter.value;
      state.wrongOnly = false;
      rebuildFlashcardQueue();
      renderAll();
    });

    els.typeFilter.addEventListener("change", () => {
      state.type = els.typeFilter.value;
      rebuildFlashcardQueue();
      renderAll();
    });

    els.modeSelect.addEventListener("change", () => {
      setMode(els.modeSelect.value);
    });

    document.querySelectorAll(".mode-tab").forEach(tab => {
      tab.addEventListener("click", () => setMode(tab.dataset.mode));
    });

    els.shuffleBtn.addEventListener("click", () => {
      shuffleCurrentMode();
      flashElement(document.querySelector(".mode-panel:not(.hidden)") || els.flashcard, "correct-flash");
    });

    els.wrongOnlyBtn.addEventListener("click", () => {
      state.wrongOnly = !state.wrongOnly;
      if (state.wrongOnly) state.mode = "flashcard";
      rebuildFlashcardQueue();
      renderAll();
    });

    els.prevFlashcardBtn.addEventListener("click", previousFlashcard);
    els.showAnswerBtn.addEventListener("click", toggleFlashcardAnswer);
    els.flashcardOrderBtns.forEach(button => {
      button.addEventListener("click", () => {
        state.flashcardOrder = button.dataset.flashcardOrder || "ordered";
        rebuildFlashcardQueue();
        renderAll();
      });
    });
    els.knewBtn.addEventListener("click", () => markFlashcard(true));
    els.missedBtn.addEventListener("click", () => markFlashcard(false));
    els.nextFlashcardBtn.addEventListener("click", nextFlashcard);

    els.startQuizBtn.addEventListener("click", startQuiz);
    els.startExamBtn.addEventListener("click", startExam);

    els.mapSetSelect.addEventListener("change", () => {
      rebuildMapQueue();
      renderMap();
    });
    els.showMapAnswerBtn.addEventListener("click", showMapAnswer);
    els.mapKnownBtn.addEventListener("click", () => markMap(true));
    els.mapMissedBtn.addEventListener("click", () => markMap(false));
    els.nextMapBtn.addEventListener("click", nextMap);

    els.clearWrongBtn.addEventListener("click", () => {
      const confirmed = window.confirm("确定清空错题本吗？这个操作只会清空本浏览器保存的错题记录。");
      if (!confirmed) return;
      state.stats.wrong = {};
      saveStats();
      renderAll();
    });

    els.searchInput.addEventListener("input", renderSearch);

    document.addEventListener("keydown", handleKeys);
  }

  function handleKeys(event) {
    if (event.target && ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) return;

    if (event.code === "Space") {
      event.preventDefault();
      if (state.mode === "flashcard") {
        toggleFlashcardAnswer();
      } else if (state.mode === "map") {
        if (state.answerShown) nextMap();
        else showMapAnswer();
      }
    }

    if (event.key === "1") {
      if (state.mode === "flashcard") markFlashcard(true);
      if (state.mode === "map") markMap(true);
    }

    if (event.key === "2") {
      if (state.mode === "flashcard") markFlashcard(false);
      if (state.mode === "map") markMap(false);
    }

    if (event.key.toLowerCase() === "r") shuffleCurrentMode();

    if (event.key === "ArrowLeft" && state.mode === "flashcard") {
      event.preventDefault();
      previousFlashcard();
    }

    if (event.key.toLowerCase() === "f") {
      state.wrongOnly = !state.wrongOnly;
      setMode("flashcard");
      rebuildFlashcardQueue();
      renderAll();
    }
  }

  function setMode(mode) {
    state.mode = mode;
    els.modeSelect.value = mode;
    Object.entries(panels).forEach(([key, panel]) => {
      panel.classList.toggle("hidden", key !== mode);
    });
    document.querySelectorAll(".mode-tab").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.mode === mode);
    });
    if (mode === "wrong") renderWrongList();
    if (mode === "search") renderSearch();
    if (mode === "map") renderMap();
    renderDashboard();
  }

  function renderAll() {
    setMode(state.mode);
    renderDashboard();
    renderUnitGrid();
    renderFlashcard();
    renderMap();
    renderWrongList();
    renderSearch();
    renderUnreadable();
  }

  function filteredQuestions(options) {
    const opts = options || {};
    let list = BANK.slice();

    if (state.unit !== "all") {
      list = list.filter(q => String(q.unit) === state.unit);
    }

    if (state.type !== "all") {
      list = list.filter(q => q.type === state.type);
    }

    if (state.wrongOnly || opts.wrongOnly) {
      list = list.filter(q => isWrong(q.id));
    }

    if (opts.excludeMap) {
      list = list.filter(q => q.type !== "map_label");
    }

    if (opts.onlyMap) {
      list = list.filter(q => q.type === "map_label");
    }

    return list;
  }

  function rebuildFlashcardQueue() {
    state.queue = filteredQuestions();
    if (state.flashcardOrder === "random") shuffle(state.queue);
    state.currentIndex = 0;
    state.flashcardHistory = [];
    state.answerShown = false;
  }

  function shuffleCurrentMode() {
    if (state.mode === "map") {
      shuffle(state.mapQueue);
      state.mapIndex = 0;
      state.answerShown = false;
      renderMap();
      return;
    }
    state.flashcardOrder = "random";
    shuffle(state.queue);
    state.currentIndex = 0;
    state.flashcardHistory = [];
    state.answerShown = false;
    renderFlashcard();
  }

  function renderDashboard() {
    const total = BANK.length;
    const wrongTotal = Object.keys(state.stats.wrong).length;
    const accuracy = state.stats.totalAnswered === 0
      ? 0
      : Math.round((state.stats.correctAnswered / state.stats.totalAnswered) * 100);

    els.totalCount.textContent = total;
    els.todayReviewed.textContent = state.stats.dailyReviewed;
    els.accuracyRate.textContent = `${accuracy}%`;
    els.wrongCount.textContent = wrongTotal;
    els.headerWrongCount.textContent = wrongTotal;
    els.xpCount.textContent = state.stats.dailyXp || 0;
    els.streakCount.textContent = state.stats.streak;
    if (els.totalXpNote) els.totalXpNote.textContent = `累计 ${state.stats.xp} XP`;

    setWidth(els.bankProgress, 100);
    setWidth(els.todayProgress, Math.min(100, state.stats.dailyReviewed * 5));
    setWidth(els.accuracyProgress, accuracy);
    setWidth(els.wrongProgress, Math.min(100, wrongTotal * 12));

    els.grindStatus.textContent = state.stats.dailyReviewed >= 20 ? "今天状态很强" : "继续推进";
    els.accuracyStatus.textContent = accuracy >= 90 ? "考试就绪" : accuracy >= 70 ? "比较稳" : "需要复习";
    els.dangerStatus.textContent = wrongTotal > 0 ? "需要清理" : "暂时安全";

    const dangerCard = document.querySelector('[data-metric="danger"]');
    if (dangerCard) dangerCard.classList.toggle("active-alert", wrongTotal > 0);

    els.wrongOnlyBtn.classList.toggle("danger-btn", state.wrongOnly);
  }

  function renderUnitGrid() {
    els.unitGrid.innerHTML = "";
    for (let unit = 1; unit <= 10; unit += 1) {
      const total = countByUnit(unit);
      const mastered = BANK.filter(q => q.unit === unit && state.stats.mastered[q.id]).length;
      const percent = total === 0 ? 0 : Math.round((mastered / total) * 100);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "unit-card";
      if (String(unit) === state.unit) card.classList.add("selected");
      if (unit === 8) card.classList.add("excluded");
      if (unit === 9 && total === 0) card.classList.add("missing");

      const status = unit === 8
        ? "不考"
        : unit === 9 && total === 0
          ? "缺失 / 无数据"
          : `${total} 题`;

      card.innerHTML = `
        <div class="unit-number">单元 ${unit}</div>
        <h3>${escapeHtml(unitTitles[unit])}</h3>
        <div class="unit-meta">
          <span>${status}</span>
          <span>${percent}%</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div>
      `;

      card.addEventListener("click", () => {
        if (unit === 8) return;
        state.unit = String(unit);
        els.unitFilter.value = String(unit);
        state.wrongOnly = false;
        rebuildFlashcardQueue();
        renderAll();
      });

      els.unitGrid.appendChild(card);
    }
  }

  function renderFlashcard() {
    if (!state.queue.length) {
      els.flashcardMeta.innerHTML = "";
      els.flashcardQuestion.textContent = state.wrongOnly
        ? "现在没有错题。继续保持。"
        : "当前筛选条件下没有题目。";
      els.flashcardImage.innerHTML = "";
      els.flashcardChoices.innerHTML = "";
      els.flashcardAnswer.classList.add("hidden");
      els.flashcardCounter.textContent = "0 / 0";
      els.prevFlashcardBtn.disabled = true;
      renderFlashcardOrderControls();
      return;
    }

    renderFlashcardOrderControls();
    const q = state.queue[state.currentIndex];
    els.flashcardCounter.textContent = `${state.currentIndex + 1} / ${state.queue.length}`;
    els.flashcardMeta.innerHTML = renderMeta(q);
    els.flashcardQuestion.textContent = q.question;
    els.flashcardImage.innerHTML = renderQuestionImage(q);
    els.flashcardChoices.innerHTML = renderChoices(q);
    els.flashcardAnswer.innerHTML = renderAnswer(q);
    els.flashcardAnswer.classList.toggle("hidden", !state.answerShown);
    els.prevFlashcardBtn.disabled = state.flashcardHistory.length === 0;
    els.showAnswerBtn.textContent = state.answerShown ? "隐藏答案 " : "显示答案 ";
    els.showAnswerBtn.appendChild(makeKbd("Space"));
  }

  function renderFlashcardOrderControls() {
    els.flashcardOrderBtns.forEach(button => {
      const active = button.dataset.flashcardOrder === state.flashcardOrder;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function renderMeta(q) {
    return [
      `<span class="meta-pill">单元 ${q.unit}</span>`,
      `<span class="meta-pill">${formatType(q.type)}</span>`,
      `<span class="meta-pill confidence-${q.confidence || "medium"}">${formatConfidence(q.confidence || "medium")}</span>`,
      `<span class="meta-pill">来源：${escapeHtml(q.source || "来源未知")}</span>`
    ].join("");
  }

  function renderChoices(q) {
    if (!q.choices || !q.choices.length) return "";
    return q.choices.map((choice, index) => {
      const letter = String.fromCharCode(65 + index);
      return `<span class="choice-chip"><strong>${letter}</strong> ${escapeHtml(choice)}</span>`;
    }).join("");
  }

  function renderQuestionImage(q) {
    if (!q.image) return "";
    return `
      <figure class="question-image">
        <img src="${escapeHtml(q.image)}" alt="${escapeHtml(q.imageAlt || q.question)}" loading="eager">
      </figure>
    `;
  }

  function renderAnswer(q) {
    const letter = q.answerLetter ? `<span class="badge">${q.answerLetter}</span> ` : "";
    const notes = q.notes ? `<div class="memory-tip"><strong>记忆提示：</strong> ${escapeHtml(q.notes)}</div>` : "";
    const keywords = q.keywords && q.keywords.length
      ? `<div class="memory-tip"><strong>关键词：</strong> ${q.keywords.map(escapeHtml).join(", ")}</div>`
      : "";
    return `
      <div class="answer-label">答案</div>
      <div>${letter}${escapeHtml(q.answer)}</div>
      ${notes}
      ${keywords}
    `;
  }

  function toggleFlashcardAnswer() {
    state.answerShown = !state.answerShown;
    renderFlashcard();
  }

  function markFlashcard(correct) {
    if (!state.queue.length) return;
    const q = state.queue[state.currentIndex];
    pushFlashcardHistory();
    recordResult(q, correct);
    flashElement(els.flashcard, correct ? "correct-flash" : "wrong-flash");
    nextFlashcard({ skipHistory: true });
  }

  function previousFlashcard() {
    const entry = state.flashcardHistory.pop();
    if (!entry) return;

    state.stats = cloneStats(entry.statsBefore);
    state.queue = restoreQueue(entry.queueIds);
    state.currentIndex = Math.min(entry.index, Math.max(0, state.queue.length - 1));
    state.answerShown = entry.answerShown;
    saveStats();
    renderAll();
  }

  function nextFlashcard(options) {
    if (!state.queue.length) return;
    if (!options || !options.skipHistory) pushFlashcardHistory();
    state.currentIndex = (state.currentIndex + 1) % state.queue.length;
    state.answerShown = false;
    if (state.wrongOnly) {
      state.queue = filteredQuestions({ wrongOnly: true });
      if (state.currentIndex >= state.queue.length) state.currentIndex = 0;
    }
    renderAll();
  }

  function pushFlashcardHistory() {
    state.flashcardHistory.push({
      index: state.currentIndex,
      answerShown: state.answerShown,
      queueIds: state.queue.map(item => item.id),
      statsBefore: cloneStats(state.stats)
    });
  }

  function startQuiz() {
    const list = filteredQuestions({ excludeMap: true });
    const round = shuffle(list.slice()).slice(0, Math.min(10, list.length));
    state.quiz = {
      questions: round,
      index: 0,
      correct: 0,
      wrong: 0,
      missed: []
    };
    renderQuiz();
  }

  function renderQuiz() {
    if (!state.quiz || !state.quiz.questions.length) {
      els.quizArea.innerHTML = `<div class="empty-state">当前筛选条件下没有小测题。</div>`;
      return;
    }

    if (state.quiz.index >= state.quiz.questions.length) {
      renderQuizSummary();
      return;
    }

    const q = state.quiz.questions[state.quiz.index];
    const number = state.quiz.index + 1;
    const total = state.quiz.questions.length;
    els.quizArea.innerHTML = `
      <article class="quiz-card">
        <div class="card-meta">${renderMeta(q)}</div>
        <h3>${number}. ${escapeHtml(q.question)}</h3>
        <div id="quizInteraction"></div>
        <div id="quizFeedback"></div>
      </article>
    `;

    const interaction = byId("quizInteraction");
    if (q.type === "multiple_choice" && q.choices) {
      interaction.innerHTML = `<div class="option-grid">${q.choices.map((choice, index) => {
        const letter = String.fromCharCode(65 + index);
        return `<button class="option-btn" type="button" data-answer="${letter}">${letter}. ${escapeHtml(choice)}</button>`;
      }).join("")}</div>`;
      interaction.querySelectorAll(".option-btn").forEach(button => {
        button.addEventListener("click", () => {
          const correct = button.dataset.answer === q.answerLetter;
          finishQuizQuestion(q, correct, `你的选择：${button.dataset.answer}`);
        });
      });
    } else if (q.type === "true_false") {
      interaction.innerHTML = `
        <div class="option-grid">
          <button class="option-btn" type="button" data-answer="True">True</button>
          <button class="option-btn" type="button" data-answer="False">False</button>
        </div>
      `;
      interaction.querySelectorAll(".option-btn").forEach(button => {
        button.addEventListener("click", () => {
          const correct = button.dataset.answer === q.answer;
          finishQuizQuestion(q, correct, `你的选择：${button.dataset.answer}`);
        });
      });
    } else {
      interaction.innerHTML = `
        <label>
          你的关键词
          <input class="short-input" id="quizShortInput" type="text" placeholder="输入关键词，然后和标准答案对比">
        </label>
        <div class="action-row" style="margin-top:12px">
          <button class="primary-btn" id="showQuizAnswerBtn" type="button">显示标准答案</button>
        </div>
      `;
      byId("showQuizAnswerBtn").addEventListener("click", () => {
        byId("quizFeedback").innerHTML = `
          <div class="answer-block">${renderAnswer(q)}</div>
          <div class="action-row" style="margin-top:12px">
            <button class="success-btn" id="quizCorrectBtn" type="button">正确</button>
            <button class="danger-btn" id="quizWrongBtn" type="button">错误</button>
          </div>
        `;
        byId("quizCorrectBtn").addEventListener("click", () => finishQuizQuestion(q, true, "自评正确"));
        byId("quizWrongBtn").addEventListener("click", () => finishQuizQuestion(q, false, "自评错误"));
      });
    }
  }

  function finishQuizQuestion(q, correct, note) {
    recordResult(q, correct);
    if (correct) state.quiz.correct += 1;
    else {
      state.quiz.wrong += 1;
      state.quiz.missed.push(q);
    }

    byId("quizFeedback").innerHTML = `
      <div class="answer-block">
        <div class="answer-label">${correct ? "正确" : "错误"}</div>
        <div>${escapeHtml(note)}</div>
        ${renderAnswer(q)}
      </div>
      <div class="action-row" style="margin-top:12px">
        <button class="primary-btn" id="quizNextBtn" type="button">下一题</button>
      </div>
    `;
    byId("quizNextBtn").addEventListener("click", () => {
      state.quiz.index += 1;
      renderQuiz();
      renderDashboard();
      renderUnitGrid();
    });
  }

  function renderQuizSummary() {
    const total = state.quiz.questions.length;
    const correct = state.quiz.correct;
    const wrong = state.quiz.wrong;
    const accuracy = total === 0 ? 0 : Math.round((correct / total) * 100);
    els.quizArea.innerHTML = `
      <article class="quiz-card">
        ${renderScorePanel(correct, wrong, total, accuracy)}
        <h3>本轮错题</h3>
        ${state.quiz.missed.length ? state.quiz.missed.map(renderResultCard).join("") : `<div class="empty-state">本轮没有错题。</div>`}
      </article>
    `;
  }

  function startExam() {
    const list = filteredQuestions({ excludeMap: true });
    const countValue = els.examCount.value;
    const count = countValue === "all" ? list.length : Math.min(Number(countValue), list.length);
    state.exam = {
      questions: shuffle(list.slice()).slice(0, count),
      revealed: false
    };
    renderExam();
  }

  function renderExam() {
    if (!state.exam || !state.exam.questions.length) {
      els.examArea.innerHTML = `<div class="empty-state">当前筛选条件下没有模拟考题。</div>`;
      return;
    }

    const revealButton = state.exam.revealed
      ? ""
      : `<button id="revealExamBtn" class="primary-btn" type="button">统一显示答案</button>`;

    els.examArea.innerHTML = `
      <div class="exam-card">
        <div class="card-meta">
          <span class="meta-pill">${state.exam.questions.length} 题</span>
          <span class="meta-pill">不即时看答案</span>
          <span class="meta-pill">模拟考试压力</span>
        </div>
      </div>
      ${state.exam.questions.map((q, index) => renderExamCard(q, index)).join("")}
      <div class="action-row">${revealButton}</div>
    `;

    const reveal = byId("revealExamBtn");
    if (reveal) {
      reveal.addEventListener("click", () => {
        state.exam.revealed = true;
        renderExam();
      });
    }

    els.examArea.querySelectorAll("[data-exam-correct]").forEach(button => {
      button.addEventListener("click", () => {
        const q = findQuestion(button.dataset.examCorrect);
        if (!q) return;
        recordResult(q, true);
        button.closest(".exam-card").classList.add("correct-flash");
        renderDashboard();
        renderUnitGrid();
      });
    });

    els.examArea.querySelectorAll("[data-exam-wrong]").forEach(button => {
      button.addEventListener("click", () => {
        const q = findQuestion(button.dataset.examWrong);
        if (!q) return;
        recordResult(q, false);
        button.closest(".exam-card").classList.add("wrong-flash");
        renderDashboard();
        renderUnitGrid();
      });
    });
  }

  function renderExamCard(q, index) {
    const choices = q.choices ? `<div class="choices">${renderChoices(q)}</div>` : "";
    const answer = state.exam.revealed
      ? `<div class="answer-block">${renderAnswer(q)}</div>
         <div class="action-row" style="margin-top:12px">
           <button class="success-btn" type="button" data-exam-correct="${q.id}">标记正确</button>
           <button class="danger-btn" type="button" data-exam-wrong="${q.id}">标记错误</button>
         </div>`
      : "";
    return `
      <article class="exam-card">
        <div class="card-meta">${renderMeta(q)}</div>
        <h3>${index + 1}. ${escapeHtml(q.question)}</h3>
        ${choices}
        ${answer}
      </article>
    `;
  }

  function rebuildMapQueue() {
    const setName = els.mapSetSelect.value;
    state.mapQueue = BANK
      .filter(q => q.type === "map_label" && (!setName || q.setName === setName))
      .sort((a, b) => String(a.labelNumber ?? "").localeCompare(String(b.labelNumber ?? ""), undefined, { numeric: true }));
    state.mapIndex = 0;
    state.answerShown = false;
  }

  function renderMap() {
    if (!state.mapQueue.length) {
      els.mapMeta.innerHTML = "";
      els.mapPrompt.textContent = "还没有载入地图标签。";
      els.mapImage.innerHTML = "";
      els.mapAnswer.classList.add("hidden");
      els.mapList.innerHTML = "";
      return;
    }

    const q = state.mapQueue[state.mapIndex];
    els.mapMeta.innerHTML = renderMeta(q);
    els.mapPrompt.textContent = `编号 ${q.labelNumber}：写出对应地点。`;
    els.mapImage.innerHTML = renderQuestionImage(q);
    els.mapAnswer.innerHTML = renderAnswer(q);
    els.mapAnswer.classList.toggle("hidden", !state.answerShown);
    els.mapList.innerHTML = state.mapQueue.map(item => `
      <div class="result-card">
        <div class="card-meta">
          <span class="meta-pill">编号 ${item.labelNumber}</span>
          <span class="meta-pill">${escapeHtml(displayMapSetName(item.setName || "Map"))}</span>
        </div>
        <h3>${state.answerShown && item.id === q.id ? escapeHtml(item.answer) : "答案已隐藏"}</h3>
      </div>
    `).join("");
  }

  function showMapAnswer() {
    state.answerShown = true;
    renderMap();
  }

  function markMap(correct) {
    if (!state.mapQueue.length) return;
    const q = state.mapQueue[state.mapIndex];
    recordResult(q, correct);
    flashElement(els.mapCard, correct ? "correct-flash" : "wrong-flash");
    nextMap();
  }

  function nextMap() {
    if (!state.mapQueue.length) return;
    state.mapIndex = (state.mapIndex + 1) % state.mapQueue.length;
    state.answerShown = false;
    renderAll();
  }

  function renderWrongList() {
    const wrongIds = Object.keys(state.stats.wrong);
    if (!wrongIds.length) {
      els.wrongList.innerHTML = `<div class="empty-state">错题攻击列表为空。答错的题会自动出现在这里。</div>`;
      return;
    }

    els.wrongList.innerHTML = wrongIds.map(id => {
      const q = findQuestion(id);
      if (!q) return "";
      const entry = state.stats.wrong[id];
      return `
        <article class="result-card">
          <div class="card-meta">${renderMeta(q)}<span class="meta-pill">错题复刷答对 ${entry.correctStreak || 0}/2</span></div>
          <h3>${escapeHtml(q.question)}</h3>
          <div class="answer-block">${renderAnswer(q)}</div>
          <div class="attack-actions">
            <button class="primary-btn" type="button" data-review-again="${q.id}">再刷一次</button>
            <button class="ghost-btn" type="button" data-remove-wrong="${q.id}">移除</button>
          </div>
        </article>
      `;
    }).join("");

    els.wrongList.querySelectorAll("[data-review-again]").forEach(button => {
      button.addEventListener("click", () => {
        const q = findQuestion(button.dataset.reviewAgain);
        if (!q) return;
        state.mode = "flashcard";
        state.queue = [q].concat(filteredQuestions().filter(item => item.id !== q.id));
        state.currentIndex = 0;
        state.flashcardHistory = [];
        state.answerShown = false;
        setMode("flashcard");
        renderFlashcard();
      });
    });

    els.wrongList.querySelectorAll("[data-remove-wrong]").forEach(button => {
      button.addEventListener("click", () => {
        delete state.stats.wrong[button.dataset.removeWrong];
        saveStats();
        renderAll();
      });
    });
  }

  function renderSearch() {
    const query = (els.searchInput.value || "").trim();
    if (!query) {
      els.searchResults.innerHTML = `<div class="empty-state">输入关键词搜索，例如 desert、Islam、Australia、map projection。</div>`;
      return;
    }

    const lower = query.toLowerCase();
    const results = BANK.filter(q => {
      return [
        q.question,
        q.answer,
        q.source,
        q.type,
        q.setName,
        String(q.unit)
      ].filter(Boolean).join(" ").toLowerCase().includes(lower);
    });

    if (!results.length) {
      els.searchResults.innerHTML = `<div class="empty-state">没有找到匹配题目。</div>`;
      return;
    }

    els.searchResults.innerHTML = results.map(q => renderResultCard(q, query)).join("");
  }

  function renderResultCard(q, query) {
    return `
      <article class="result-card">
        <div class="card-meta">${renderMeta(q)}</div>
        <h3>${highlight(escapeHtml(q.question), query)}</h3>
        <div class="answer-block">${renderAnswer(q)}</div>
      </article>
    `;
  }

  function renderUnreadable() {
    if (!UNREADABLE.length) {
      els.unreadableList.innerHTML = `<div class="empty-state">没有记录无法识别题。</div>`;
      return;
    }

    els.unreadableList.innerHTML = UNREADABLE.map(item => `
      <article class="result-card">
        <div class="card-meta">
          <span class="meta-pill">单元 ${item.unit}</span>
          <span class="meta-pill confidence-unreadable">无法识别</span>
        </div>
        <h3>${escapeHtml(item.question)}</h3>
        <p>${escapeHtml(item.reason || "需要人工确认。")}</p>
        <div class="source-line">${escapeHtml(item.source || "")}</div>
      </article>
    `).join("");
  }

  function recordResult(q, correct) {
    const wasWrong = isWrong(q.id);
    let xpGain = 5;
    state.stats.dailyReviewed += 1;
    state.stats.totalAnswered += 1;
    state.stats.xp += 5;

    if (correct) {
      state.stats.correctAnswered += 1;
      state.stats.streak += 1;
      state.stats.mastered[q.id] = true;
      state.stats.xp += wasWrong ? 15 : 10;
      xpGain += wasWrong ? 15 : 10;

      if (wasWrong) {
        state.stats.wrong[q.id].correctStreak = (state.stats.wrong[q.id].correctStreak || 0) + 1;
        if (state.stats.wrong[q.id].correctStreak >= 2) {
          delete state.stats.wrong[q.id];
        }
      }
    } else {
      state.stats.streak = 0;
      state.stats.wrong[q.id] = {
        misses: ((state.stats.wrong[q.id] && state.stats.wrong[q.id].misses) || 0) + 1,
        correctStreak: 0,
        lastMissedAt: new Date().toISOString()
      };
    }

    state.stats.dailyXp = (state.stats.dailyXp || 0) + xpGain;
    saveStats();
    renderDashboard();
    renderUnitGrid();
  }

  function cloneStats(stats) {
    return JSON.parse(JSON.stringify(stats));
  }

  function restoreQueue(ids) {
    if (!Array.isArray(ids) || !ids.length) return filteredQuestions();
    const byQuestionId = new Map(BANK.map(q => [q.id, q]));
    const restored = ids.map(id => byQuestionId.get(id)).filter(Boolean);
    return restored.length ? restored : filteredQuestions();
  }

  function renderScorePanel(correct, wrong, total, accuracy) {
    return `
      <div class="score-panel">
        <div class="score-tile"><span>得分</span><strong>${correct}/${total}</strong></div>
        <div class="score-tile"><span>正确率</span><strong>${accuracy}%</strong></div>
        <div class="score-tile"><span>正确</span><strong>${correct}</strong></div>
        <div class="score-tile"><span>错误</span><strong>${wrong}</strong></div>
      </div>
      <div class="answer-block">
        <div class="answer-label">评级</div>
        <strong>${ratingFor(accuracy)}</strong>
      </div>
    `;
  }

  function ratingFor(accuracy) {
    if (accuracy >= 90) return "考试杀手";
    if (accuracy >= 75) return "比较稳";
    if (accuracy >= 60) return "还要复习";
    return "回错题本补漏洞";
  }

  function isWrong(id) {
    return Boolean(state.stats.wrong[id]);
  }

  function findQuestion(id) {
    return BANK.find(q => q.id === id);
  }

  function countByUnit(unit) {
    return BANK.filter(q => q.unit === unit).length;
  }

  function formatType(type) {
    const labels = {
      multiple_choice: "选择题",
      true_false: "判断题",
      short_answer: "简答题",
      map_label: "地图标签",
      long_response: "大题"
    };
    return labels[type] || String(type || "").replace(/_/g, " ");
  }

  function formatConfidence(confidence) {
    const labels = {
      high: "高置信",
      medium: "中置信",
      low: "低置信",
      unreadable: "无法识别"
    };
    return labels[confidence] || confidence;
  }

  function displayMapSetName(name) {
    const labels = {
      "Unit 2 Latitude Lines": "单元 2 纬线地图",
      "Unit 5 Map Set A": "单元 5 地图 A",
      "Unit 5 Map Set B": "单元 5 地图 B",
      "Unit 6 Africa South of the Sahara Map A": "单元 6 撒哈拉以南非洲地图 A",
      "Unit 7 South Asia Map A": "单元 7 南亚地图 A",
      "Unit 9 Southeast Asia Map": "单元 9 东南亚地图",
      "Unit 10 Map Set A": "单元 10 地图 A",
      "Unit 10 Corrected Map Set B": "单元 10 错题修正版地图 B",
      Map: "地图"
    };
    return labels[name] || name;
  }

  function setWidth(el, value) {
    if (!el) return;
    el.style.width = `${Math.max(0, Math.min(100, value))}%`;
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = list[i];
      list[i] = list[j];
      list[j] = temp;
    }
    return list;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function highlight(text, query) {
    if (!query) return text;
    const safe = escapeRegExp(query);
    return text.replace(new RegExp(`(${safe})`, "gi"), '<mark class="highlight">$1</mark>');
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function flashElement(el, className) {
    if (!el) return;
    el.classList.remove("correct-flash", "wrong-flash");
    void el.offsetWidth;
    el.classList.add(className);
    window.setTimeout(() => el.classList.remove(className), 360);
  }

  function makeKbd(text) {
    const kbd = document.createElement("kbd");
    kbd.textContent = text;
    return kbd;
  }
})();
