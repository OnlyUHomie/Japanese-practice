(() => {
  const sourceEntries = Array.isArray(window.LOCAL_VOCAB_ITEMS) ? window.LOCAL_VOCAB_ITEMS : [];
  const existingEntries = window.STUDY_LISTS.vocab;
  const existingKeys = new Set(existingEntries.map(entry => `${entry.term}\u0000${entry.reading}`));
  const entries = sourceEntries.filter(entry => !existingKeys.has(`${entry.term}\u0000${entry.reading}`));

  const studyEntries = entries.map(entry => ({
    term: entry.term,
    reading: entry.reading,
    meaning: entry.meaning,
    example: `Đối chiếu cách đọc bằng JMdict · mục ${entry.sourceIndex}`,
    source: "Từ vựng cục bộ · OCR + JMdict"
  }));
  window.STUDY_LISTS.vocab = [...existingEntries, ...studyEntries]
    .sort((left, right) => left.term.localeCompare(right.term, "ja"));

  const readings = [...new Set(sourceEntries.map(entry => entry.reading))];
  const meanings = [...new Set(sourceEntries.map(entry => entry.meaning))];
  const quizQuestions = [];

  function makeOptions(correct, pool, seed) {
    const distractors = pool.filter(value => value !== correct);
    if (distractors.length < 3) return null;
    const start = seed % distractors.length;
    const options = [correct];
    for (let offset = 0; offset < distractors.length && options.length < 4; offset += 1) {
      const option = distractors[(start + offset) % distractors.length];
      if (!options.includes(option)) options.push(option);
    }
    return options.length === 4 ? options : null;
  }

  sourceEntries.forEach(entry => {
    const readingOptions = makeOptions(entry.reading, readings, entry.sourceIndex);
    if (readingOptions) {
      quizQuestions.push({
        id: `local-vocab-${entry.sourceIndex}-reading`,
        format: "vocab-reading",
        prompt: `「${entry.term}」の正しい読み方はどれですか。`,
        options: readingOptions,
        answer: 0,
        explanation: `「${entry.term}」は「${entry.reading}」と読みます。 Nghĩa: ${entry.meaning}.`,
        source: `Từ vựng cục bộ · mục ${entry.sourceIndex}`
      });
    }

    const meaningOptions = makeOptions(entry.meaning, meanings, entry.sourceIndex);
    if (meaningOptions) {
      quizQuestions.push({
        id: `local-vocab-${entry.sourceIndex}-meaning`,
        format: "vocab-context",
        prompt: `「${entry.term}」（${entry.reading}）の意味はどれですか。`,
        options: meaningOptions,
        answer: 0,
        explanation: `「${entry.term}」（${entry.reading}）は「${entry.meaning}」という意味です。`,
        source: `Từ vựng cục bộ · mục ${entry.sourceIndex}`
      });
    }
  });

  window.QUIZ_BANK.vocab.push(...quizQuestions);
})();
