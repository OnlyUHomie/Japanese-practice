const SECTIONS = {
  kanji: "Kanji",
  reading: "Đọc hiểu",
  vocab: "Từ vựng",
  grammar: "Ngữ pháp"
};
const STORAGE_KEY = "kotoba-study-progress-v1";
const EXAM_MINUTES = 45;
const QUESTIONS_PER_SECTION = 10;
const EXPOSURE_WEIGHTS = [100, 60, 30, 0];
const FORMAT_LABELS = {
  "kanji-reading": "Đọc cách đọc",
  "kanji-writing": "Chọn chữ viết",
  "kanji-context": "Kanji trong ngữ cảnh",
  "vocab-context": "Từ trong ngữ cảnh",
  "vocab-reading": "Đọc từ vựng",
  "vocab-synonym": "Từ gần nghĩa",
  "vocab-usage": "Cách dùng từ",
  "grammar-choice": "Chọn mẫu ngữ pháp",
  "grammar-order": "Sắp xếp câu ★",
  "grammar-paragraph": "Ngữ pháp đoạn văn",
  "reading-short": "Đọc đoạn ngắn",
  "reading-medium": "Đọc đoạn vừa",
  "reading-long": "Đọc đoạn dài",
  "reading-search": "Tìm thông tin"
};
const homeScreen = document.getElementById("home-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const kanjiWeekScreen = document.getElementById("kanji-week-screen");
const libraryScreen = document.getElementById("library-screen");
const notice = document.getElementById("app-notice");
let noticeTimer;
let stats = readStats();
let session = null;
let activeLibrary = "kanji";

function freshStats() {
  return { sessions: 0, bestExam: 0, wrongIds: [], exposures: {} };
}

function readStats() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return freshStats();
    const parsed = JSON.parse(saved);
    return {
      sessions: Number.isInteger(parsed.sessions) ? parsed.sessions : 0,
      bestExam: Number.isFinite(parsed.bestExam) ? parsed.bestExam : 0,
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds.filter(id => typeof id === "string") : [],
      exposures: parsed.exposures && typeof parsed.exposures === "object" && !Array.isArray(parsed.exposures)
        ? Object.fromEntries(Object.entries(parsed.exposures)
          .filter(([id, level]) => typeof id === "string" && Number.isInteger(level) && level >= 0 && level < EXPOSURE_WEIGHTS.length))
        : {}
    };
  } catch (error) {
    showNotice("Không thể đọc tiến độ đã lưu trên trình duyệt. Bạn vẫn có thể làm bài, nhưng tiến độ mới có thể không được lưu.");
    return freshStats();
  }
}

function saveStats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (error) {
    showNotice("Không lưu được tiến độ vào trình duyệt này. Bạn vẫn có thể xem kết quả của lượt hiện tại.");
  }
}

function showNotice(message) {
  notice.textContent = message;
  notice.hidden = false;
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => { notice.hidden = true; }, 5000);
}

function updateHomeStats() {
  document.getElementById("stat-sessions").textContent = String(stats.sessions);
  document.getElementById("stat-best").textContent = stats.bestExam ? `${stats.bestExam}%` : "—";
  document.getElementById("progress-caption").textContent = stats.sessions
    ? "Tiến độ được lưu riêng trên trình duyệt này."
    : "Bắt đầu một lượt để ghi lại tiến độ nhé.";
}

function shuffle(items) {
  const result = items.slice();
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function sample(items, count) {
  return shuffle(items).slice(0, Math.min(count, items.length));
}

function questionFormat(question, section) {
  if (question.format) return question.format;
  if (question.wordOrder) return "grammar-order";
  if (section === "kanji") {
    if (question.prompt.includes("書き") || question.prompt.includes("かんけい")) return "kanji-writing";
    return question.prompt.includes("意味") || question.prompt.startsWith("Biển ") ? "kanji-context" : "kanji-reading";
  }
  if (section === "vocab") {
    if (question.prompt.includes("読み方")) return "vocab-reading";
    if (question.prompt.includes("反対") || question.prompt.includes("近い言葉")) return "vocab-synonym";
    return "vocab-context";
  }
  if (section === "grammar") return question.passage ? "grammar-paragraph" : "grammar-choice";
  if (question.source && /Tờ rơi|Quảng cáo|Thông báo/.test(question.source)) return "reading-search";
  const length = question.passage ? question.passage.length : 0;
  return length > 230 ? "reading-long" : length > 125 ? "reading-medium" : "reading-short";
}

function exposureWeight(question) {
  return EXPOSURE_WEIGHTS[stats.exposures[question.id] || 0];
}

function weightedPick(questions) {
  const totalWeight = questions.reduce((total, question) => total + exposureWeight(question), 0);
  let target = Math.random() * totalWeight;
  for (const question of questions) {
    target -= exposureWeight(question);
    if (target < 0) return question;
  }
  return questions[questions.length - 1];
}

function weightedBalancedSample(questions, section, count) {
  const sampleSize = Math.min(count, questions.length);
  if (!sampleSize) return [];

  if (questions.filter(question => exposureWeight(question) > 0).length < sampleSize) {
    questions.forEach(question => { delete stats.exposures[question.id]; });
    saveStats();
  }

  const groups = new Map();
  questions.forEach(question => {
    const format = questionFormat(question, section);
    if (!groups.has(format)) groups.set(format, []);
    groups.get(format).push(question);
  });

  const selected = [];
  const selectedIds = new Set();
  const availableFormats = shuffle([...groups.keys()].filter(format =>
    groups.get(format).some(question => exposureWeight(question) > 0)
  ));
  availableFormats.slice(0, sampleSize).forEach(format => {
    const question = weightedPick(groups.get(format).filter(item => !selectedIds.has(item.id) && exposureWeight(item) > 0));
    selected.push(question);
    selectedIds.add(question.id);
  });

  while (selected.length < sampleSize) {
    const remaining = questions.filter(question => !selectedIds.has(question.id) && exposureWeight(question) > 0);
    if (!remaining.length) break;
    const question = weightedPick(remaining);
    selected.push(question);
    selectedIds.add(question.id);
  }

  return shuffle(selected);
}

function markQuestionSeen(question) {
  if (!session.seenIds.has(question.id)) {
    const level = stats.exposures[question.id] || 0;
    stats.exposures[question.id] = Math.min(level + 1, EXPOSURE_WEIGHTS.length - 1);
    session.seenIds.add(question.id);
    saveStats();
  }
}

function randomizeOptions(question) {
  const options = shuffle(question.options.map((text, index) => ({ text, index })));
  return {
    ...question,
    options: options.map(option => option.text),
    answer: options.findIndex(option => option.index === question.answer)
  };
}

function updatePoolSizes() {
  Object.keys(SECTIONS).forEach(section => {
    const element = document.getElementById(`${section}-pool-size`);
    const count = section === "kanji" ? window.KANJI_WEEK_QUESTIONS.length : window.QUIZ_BANK[section].length;
    if (element) element.textContent = `${count} câu`;
  });
}

function renderKanjiWeeks() {
  const grid = document.getElementById("kanji-week-grid");
  grid.replaceChildren();
  for (let week = 1; week <= 5; week += 1) {
    const entries = window.KANJI_STUDY_LIST.filter(entry => entry.week === week);
    const questions = window.KANJI_WEEK_QUESTIONS.filter(question => question.week === week);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "week-card";
    button.dataset.week = String(week);
    button.innerHTML = `<span class="week-card-index">WEEK 0${week}</span><strong>Tuần ${week}</strong><span>${entries.length} Kanji · ${questions.length} câu hỏi</span><span class="week-card-action">Ôn 10 câu ngẫu nhiên <b aria-hidden="true">↗</b></span>`;
    grid.append(button);
  }
}

function showHome() {
  quizScreen.hidden = true;
  resultScreen.hidden = true;
  kanjiWeekScreen.hidden = true;
  libraryScreen.hidden = true;
  homeScreen.hidden = false;
  updateHomeStats();
}

function showKanjiWeeks() {
  homeScreen.hidden = true;
  quizScreen.hidden = true;
  resultScreen.hidden = true;
  libraryScreen.hidden = true;
  kanjiWeekScreen.hidden = false;
  renderKanjiWeeks();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showLibrary(category = activeLibrary) {
  activeLibrary = category;
  homeScreen.hidden = true;
  quizScreen.hidden = true;
  resultScreen.hidden = true;
  kanjiWeekScreen.hidden = true;
  libraryScreen.hidden = false;
  document.querySelectorAll(".library-tab").forEach(button => {
    const selected = button.dataset.library === activeLibrary;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  renderLibrary();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function normalizeSearch(value) {
  return value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function renderLibrary() {
  const entries = window.STUDY_LISTS[activeLibrary];
  const query = normalizeSearch(document.getElementById("library-search").value.trim());
  const filtered = entries.filter(entry => normalizeSearch(Object.values(entry).join(" ")).includes(query));
  const results = document.getElementById("library-results");
  results.replaceChildren();
  document.getElementById("library-count").textContent = `${filtered.length} / ${entries.length} mục`;
  document.getElementById("library-scope").textContent = activeLibrary === "kanji"
    ? `${entries.length} mục đã nhập · phạm vi sách khoảng 274`
    : activeLibrary === "vocab"
      ? `${entries.length} từ đã nhập · gồm 261 mục bổ sung OCR + JMdict`
      : `${entries.length} cấu trúc · phạm vi 1–54`;

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "library-empty";
    empty.textContent = "Không tìm thấy mục phù hợp. Thử từ khóa khác nhé.";
    results.append(empty);
    return;
  }

  filtered.forEach(entry => {
    const card = document.createElement("article");
    card.className = "library-entry";
    const top = document.createElement("div");
    top.className = "library-entry-top";
    const title = document.createElement("h2");
    title.textContent = activeLibrary === "kanji" ? entry.kanji : entry.term;
    top.append(title);
    const detail = document.createElement("span");
    detail.className = "library-entry-detail";
    const readings = activeLibrary === "kanji" && Array.isArray(entry.readings)
      ? entry.readings.join(" · ")
      : entry.reading;
    detail.textContent = activeLibrary === "kanji"
      ? `${readings} · Hán Việt: ${entry.hanViet} · Tuần ${entry.week}`
      : activeLibrary === "vocab"
        ? entry.reading
        : entry.source || "Ngữ pháp";
    top.append(detail);
    card.append(top);

    const meaning = document.createElement("p");
    meaning.className = "library-entry-meaning";
    meaning.textContent = entry.meaning;
    card.append(meaning);

    const example = document.createElement("p");
    example.className = "library-entry-example";
    if (activeLibrary === "kanji") example.textContent = `Ví dụ: ${entry.word}（${entry.wordReading}） — ${entry.wordMeaning}`;
    else if (activeLibrary === "vocab") example.textContent = entry.example;
    else example.textContent = `Câu minh họa (${entry.form}): ${entry.example}`;
    card.append(example);
    results.append(card);
  });
}

function startSession(mode, section, week = null) {
  const bank = window.QUIZ_BANK;
  let questions;

  if (mode === "exam") {
    questions = Object.keys(SECTIONS).flatMap(key => {
      const pool = key === "kanji" ? window.KANJI_WEEK_QUESTIONS : bank[key];
      return weightedBalancedSample(pool, key, QUESTIONS_PER_SECTION);
    });
    questions = shuffle(questions);
  } else if (mode === "wrong") {
    const wrongIds = new Set(stats.wrongIds);
    questions = Object.keys(SECTIONS).flatMap(key => bank[key].filter(question => wrongIds.has(question.id)));
    questions = shuffle(questions);
  } else {
    const pool = section === "kanji" && week
      ? window.KANJI_WEEK_QUESTIONS.filter(question => question.week === week)
      : bank[section];
    questions = weightedBalancedSample(pool, section, QUESTIONS_PER_SECTION);
  }

  if (!questions || questions.length === 0) {
    showNotice(mode === "wrong"
      ? "Chưa có câu sai nào được lưu. Làm một lượt luyện tập trước nhé."
      : "Phần này chưa có câu hỏi để bắt đầu.");
    return;
  }

  questions = questions.map(randomizeOptions);
  if (session && session.timerId) window.clearInterval(session.timerId);
  session = {
    mode,
    section: section || null,
    week,
    questions,
    answers: {},
    seenIds: new Set(),
    index: 0,
    startedAt: Date.now(),
    secondsLeft: mode === "exam" ? EXAM_MINUTES * 60 : null,
    timerId: null
  };

  homeScreen.hidden = true;
  kanjiWeekScreen.hidden = true;
  libraryScreen.hidden = true;
  resultScreen.hidden = true;
  quizScreen.hidden = false;
  document.getElementById("quiz-mode-label").textContent = modeLabel(mode, section, week);
  document.getElementById("quiz-timer").hidden = mode !== "exam";
  document.getElementById("finish-quiz").hidden = mode !== "exam";
  document.getElementById("next-question").hidden = false;
  document.getElementById("previous-question").hidden = false;
  renderQuestion();

  if (mode === "exam") {
    updateTimer();
    session.timerId = window.setInterval(updateTimer, 1000);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function modeLabel(mode, section, week) {
  if (mode === "exam") return "ĐỀ TỔNG HỢP · 45 PHÚT";
  if (mode === "wrong") return "ÔN LẠI CÂU SAI";
  if (section === "kanji" && week) return `LUYỆN RIÊNG · KANJI · TUẦN ${week}`;
  return `LUYỆN RIÊNG · ${SECTIONS[section].toUpperCase()}`;
}

function updateTimer() {
  if (!session || session.mode !== "exam") return;
  const elapsed = Math.floor((Date.now() - session.startedAt) / 1000);
  session.secondsLeft = Math.max(0, EXAM_MINUTES * 60 - elapsed);
  const minutes = Math.floor(session.secondsLeft / 60);
  const seconds = session.secondsLeft % 60;
  const timer = document.getElementById("quiz-timer");
  timer.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  timer.classList.toggle("timer-warning", session.secondsLeft <= 5 * 60);
  if (session.secondsLeft === 0) finishSession(true);
}

function renderQuestion() {
  const question = session.questions[session.index];
  markQuestionSeen(question);
  const selected = session.answers[question.id];
  const isPractice = session.mode !== "exam";
  document.getElementById("question-counter").textContent = `CÂU ${session.index + 1} / ${session.questions.length}`;
  document.getElementById("question-section").textContent = SECTIONS[sectionFor(question.id)];
  document.getElementById("question-source").textContent = question.source || "";
  const format = document.getElementById("question-format");
  format.textContent = FORMAT_LABELS[questionFormat(question, sectionFor(question.id))] || "Luyện tập";
  document.getElementById("question-prompt").textContent = question.prompt;

  const passage = document.getElementById("question-passage");
  passage.textContent = question.passage || "";
  passage.hidden = !question.passage;
  const orderPrompt = document.getElementById("word-order-prompt");
  orderPrompt.replaceChildren();
  orderPrompt.hidden = !question.wordOrder;
  if (question.wordOrder) {
    const parts = document.createElement("div");
    parts.className = "word-order-parts";
    question.wordOrder.scrambled.forEach(part => {
      const chip = document.createElement("span");
      chip.textContent = part;
      parts.append(chip);
    });
    const slots = document.createElement("div");
    slots.className = "word-order-slots";
    question.wordOrder.scrambled.forEach((_, index) => {
      const slot = document.createElement("span");
      slot.className = index === question.wordOrder.starIndex ? "word-order-slot is-star" : "word-order-slot";
      slot.textContent = index === question.wordOrder.starIndex ? "★" : String(index + 1);
      slots.append(slot);
    });
    const hint = document.createElement("span");
    hint.className = "word-order-hint";
    hint.textContent = "Sắp xếp các cụm từ rồi chọn cụm ở vị trí ★.";
    orderPrompt.append(parts, slots, hint);
  }

  const options = document.getElementById("answer-options");
  options.replaceChildren();
  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-option";
    button.setAttribute("aria-pressed", String(selected === index));
    button.disabled = isPractice && selected !== undefined;
    if (selected === index) button.classList.add("selected");
    if (isPractice && selected !== undefined && index === question.answer) button.classList.add("correct");
    if (isPractice && selected === index && selected !== question.answer) button.classList.add("incorrect");

    const key = document.createElement("span");
    key.className = "option-key";
    key.textContent = String.fromCharCode(65 + index);
    const text = document.createElement("span");
    text.textContent = option;
    button.append(key, text);
    button.addEventListener("click", () => chooseAnswer(question, index));
    options.append(button);
  });

  const feedback = document.getElementById("answer-feedback");
  feedback.hidden = true;
  feedback.classList.remove("is-wrong");
  if (isPractice && selected !== undefined) {
    const isCorrect = selected === question.answer;
    feedback.classList.toggle("is-wrong", !isCorrect);
    feedback.replaceChildren();
    const heading = document.createElement("strong");
    heading.textContent = isCorrect ? "Chính xác!" : `Chưa đúng · Đáp án: ${question.options[question.answer]}`;
    const detail = document.createElement("span");
    detail.textContent = question.explanation;
    feedback.append(heading, detail);
    feedback.hidden = false;
  }

  document.getElementById("quiz-progress-bar").style.width = `${((session.index + 1) / session.questions.length) * 100}%`;
  document.getElementById("answered-count").textContent = `Đã chọn ${Object.keys(session.answers).length}/${session.questions.length} câu`;
  document.getElementById("previous-question").disabled = session.index === 0;
  const isLast = session.index === session.questions.length - 1;
  document.getElementById("next-question").hidden = isLast;
  document.getElementById("finish-quiz").hidden = session.mode !== "exam" || !isLast;
  if (session.mode !== "exam" && isLast) {
    document.getElementById("next-question").hidden = false;
    document.getElementById("next-question").innerHTML = "Xem kết quả <span aria-hidden=\"true\">→</span>";
  } else if (!isLast) {
    document.getElementById("next-question").innerHTML = "Câu tiếp theo <span aria-hidden=\"true\">→</span>";
  }
}

function sectionFor(questionId) {
  return Object.keys(SECTIONS).find(key => window.QUIZ_BANK[key].some(question => question.id === questionId));
}

function chooseAnswer(question, answerIndex) {
  if (session.mode !== "exam" && session.answers[question.id] !== undefined) return;
  session.answers[question.id] = answerIndex;
  renderQuestion();
}

function moveQuestion(offset) {
  const nextIndex = session.index + offset;
  if (nextIndex < 0 || nextIndex >= session.questions.length) return;
  session.index = nextIndex;
  renderQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function finishSession(timeExpired) {
  if (!session) return;
  const unanswered = session.questions.length - Object.keys(session.answers).length;
  if (!timeExpired && session.mode === "exam" && unanswered > 0
      && !window.confirm(`Bạn còn ${unanswered} câu chưa chọn. Vẫn nộp bài?`)) return;
  if (session.timerId) window.clearInterval(session.timerId);

  const correctCount = session.questions.reduce((total, question) =>
    total + (session.answers[question.id] === question.answer ? 1 : 0), 0);
  const percentage = Math.round((correctCount / session.questions.length) * 100);
  const incorrectIds = session.questions
    .filter(question => session.answers[question.id] !== undefined && session.answers[question.id] !== question.answer)
    .map(question => question.id);
  const correctedIds = session.questions
    .filter(question => session.answers[question.id] === question.answer)
    .map(question => question.id);
  stats.sessions += 1;
  stats.wrongIds = [...new Set([...stats.wrongIds.filter(id => !correctedIds.includes(id)), ...incorrectIds])];
  if (session.mode === "exam") stats.bestExam = Math.max(stats.bestExam, percentage);
  saveStats();
  updateHomeStats();

  quizScreen.hidden = true;
  resultScreen.hidden = false;
  renderResults(correctCount, percentage, timeExpired, unanswered);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderResults(correctCount, percentage, timeExpired, unanswered) {
  document.getElementById("result-mode-label").textContent = modeLabel(session.mode, session.section, session.week);
  const summary = document.getElementById("result-summary");
  const headline = percentage >= 80 ? "Nền tảng rất vững!" : percentage >= 60 ? "Bạn đang tiến bộ." : "Cùng xem lại phần cần củng cố.";
  const detail = timeExpired
    ? "Hết giờ — bài đã được nộp tự động. Hãy xem lại lời giải bên dưới."
    : `${correctCount}/${session.questions.length} câu đúng${unanswered ? ` · ${unanswered} câu chưa chọn` : ""}. Câu sai được lưu để bạn ôn lại.`;
  summary.replaceChildren();

  const ring = document.createElement("div");
  ring.className = "score-ring";
  const score = document.createElement("strong");
  score.textContent = `${percentage}%`;
  const scoreLabel = document.createElement("span");
  scoreLabel.textContent = `${correctCount}/${session.questions.length} câu`;
  ring.append(score, scoreLabel);
  const copy = document.createElement("div");
  copy.className = "result-copy";
  const title = document.createElement("h1");
  title.textContent = headline;
  const description = document.createElement("p");
  description.textContent = detail;
  copy.append(title, description);
  summary.append(ring, copy);

  const sectionResults = document.getElementById("section-results");
  sectionResults.replaceChildren();
  Object.keys(SECTIONS).forEach(section => {
    const questions = session.questions.filter(question => sectionFor(question.id) === section);
    if (!questions.length) return;
    const correct = questions.filter(question => session.answers[question.id] === question.answer).length;
    const card = document.createElement("div");
    card.className = "section-result";
    const name = document.createElement("span");
    name.textContent = SECTIONS[section];
    const scoreText = document.createElement("strong");
    scoreText.textContent = `${correct}/${questions.length}`;
    card.append(name, scoreText);
    sectionResults.append(card);
  });

  document.getElementById("review-count").textContent = `${session.questions.length} câu`;
  const review = document.getElementById("answer-review");
  review.replaceChildren();
  session.questions.forEach((question, index) => {
    const selected = session.answers[question.id];
    const isCorrect = selected === question.answer;
    const item = document.createElement("article");
    item.className = `review-item${selected === undefined ? " is-unanswered" : isCorrect ? "" : " is-wrong"}`;

    const top = document.createElement("div");
    top.className = "review-item-top";
    const label = document.createElement("span");
    label.textContent = `${String(index + 1).padStart(2, "0")} · ${SECTIONS[sectionFor(question.id)]}`;
    const result = document.createElement("span");
    result.textContent = selected === undefined ? "Chưa trả lời" : isCorrect ? "Đúng" : "Cần ôn lại";
    top.append(label, result);

    const title = document.createElement("h3");
    title.textContent = question.prompt;
    item.append(top, title);
    if (question.passage) {
      const passage = document.createElement("div");
      passage.className = "review-passage";
      passage.textContent = question.passage;
      item.append(passage);
    }
    const answerText = document.createElement("p");
    answerText.className = "review-answer";
    const yourAnswer = selected === undefined ? "Chưa chọn" : question.options[selected];
    answerText.innerHTML = `<strong>Bạn chọn:</strong> ${escapeHtml(yourAnswer)} &nbsp;·&nbsp; <strong>Đáp án:</strong> ${escapeHtml(question.options[question.answer])}`;
    const explanation = document.createElement("p");
    explanation.className = "review-explanation";
    explanation.textContent = question.explanation;
    item.append(answerText, explanation);
    if (question.wordOrder) {
      const orderedSentence = document.createElement("p");
      orderedSentence.className = "review-explanation";
      orderedSentence.textContent = `Câu hoàn chỉnh: ${question.wordOrder.answer.join(" ")}`;
      item.append(orderedSentence);
    }
    review.append(item);
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  })[character]);
}

document.getElementById("start-exam").addEventListener("click", () => startSession("exam"));
document.querySelectorAll("[data-section]").forEach(button => {
  button.addEventListener("click", () => {
    if (button.dataset.section === "kanji") showKanjiWeeks();
    else startSession("practice", button.dataset.section);
  });
});
document.getElementById("kanji-week-grid").addEventListener("click", event => {
  const button = event.target.closest("[data-week]");
  if (button) startSession("practice", "kanji", Number(button.dataset.week));
});
document.getElementById("home-from-weeks").addEventListener("click", showHome);
document.getElementById("open-library").addEventListener("click", () => showLibrary());
document.getElementById("home-from-library").addEventListener("click", showHome);
document.querySelectorAll(".library-tab").forEach(button => {
  button.addEventListener("click", () => showLibrary(button.dataset.library));
});
document.getElementById("library-search").addEventListener("input", renderLibrary);
document.getElementById("review-wrong").addEventListener("click", () => startSession("wrong"));
document.getElementById("previous-question").addEventListener("click", () => moveQuestion(-1));
document.getElementById("next-question").addEventListener("click", () => {
  if (session.index === session.questions.length - 1) finishSession(false);
  else moveQuestion(1);
});
document.getElementById("finish-quiz").addEventListener("click", () => finishSession(false));
document.getElementById("quit-quiz").addEventListener("click", () => {
  if (Object.keys(session.answers).length && !window.confirm("Thoát bây giờ? Tiến độ của lượt này sẽ không được ghi.")) return;
  if (session.timerId) window.clearInterval(session.timerId);
  session = null;
  showHome();
});
document.getElementById("home-from-results").addEventListener("click", () => {
  showHome();
});
document.getElementById("restart-quiz").addEventListener("click", () => {
  const { mode, section, week } = session;
  startSession(mode, section, week);
});

updateHomeStats();
updatePoolSizes();
