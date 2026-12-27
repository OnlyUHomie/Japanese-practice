const kanjiEntries = [
  [1, "駐", "ちゅう", "Trú", "đỗ, đậu xe", "駐車", "đỗ xe"],
  [1, "無", "む", "Vô", "không có", "無料", "miễn phí"],
  [1, "満", "まん", "Mãn", "đầy, thỏa mãn", "満車", "bãi xe đã kín chỗ"],
  [1, "向", "むかう", "Hướng", "hướng về", "向かう", "đi về phía"],
  [1, "禁", "きん", "Cấm", "cấm", "禁止", "cấm đoán"],
  [1, "関", "かん", "Quan", "liên quan", "関心", "sự quan tâm"],
  [1, "係", "かかり", "Hệ", "người phụ trách", "係", "người phụ trách"],
  [1, "断", "だん", "Đoán", "ngắt, từ chối", "断水", "ngừng cấp nước"],
  [1, "横", "よこ", "Hoành", "ngang, bên cạnh", "横断歩道", "vạch sang đường"],
  [1, "押", "おす", "Áp", "ấn, đẩy", "押す", "ấn"],
  [1, "式", "しき", "Thức", "kiểu, nghi thức", "押しボタン式", "kiểu nút bấm"],
  [1, "信", "しん", "Tín", "tin, tín hiệu", "信号", "đèn tín hiệu"],
  [1, "号", "ごう", "Hiệu", "số hiệu", "号車", "toa xe số..."],
  [1, "確", "たしか", "Xác", "chắc chắn, xác nhận", "確かめる", "xác nhận, kiểm tra"],
  [1, "認", "にん", "Nhận", "xác nhận, công nhận", "確認", "xác nhận"],
  [1, "飛", "とぶ", "Phi", "bay", "飛ぶ", "bay"],
  [2, "準", "じゅん", "Chuẩn", "chuẩn bị, tiêu chuẩn", "準備", "chuẩn bị"],
  [2, "備", "そなえる", "Bị", "chuẩn bị, dự trữ", "備える", "chuẩn bị, trang bị"],
  [2, "営", "えい", "Doanh", "kinh doanh", "営業", "kinh doanh"],
  [2, "閉", "しまる", "Bế", "đóng", "閉まる", "đóng lại"],
  [2, "案", "あん", "Án", "đề án, chỉ dẫn", "案内", "hướng dẫn"],
  [2, "内", "うち", "Nội", "bên trong", "内側", "phía bên trong"],
  [2, "予", "よ", "Dự", "dự định trước", "予定", "dự định, lịch trình"],
  [2, "約", "やく", "Ước", "hẹn, ước định", "予約", "đặt trước"],
  [2, "煙", "けむり", "Yên", "khói", "禁煙", "cấm hút thuốc"],
  [2, "当", "あたる", "Đương", "đúng, trúng", "本当", "sự thật"],
  [2, "全", "ぜん", "Toàn", "toàn bộ", "全部", "tất cả"],
  [2, "客", "きゃく", "Khách", "khách", "お客さん", "khách hàng"],
  [2, "様", "よう", "Dạng", "tình trạng, dáng vẻ", "様子", "tình hình"],
  [2, "解", "かい", "Giải", "giải thích, hiểu", "理解", "sự hiểu biết"],
  [2, "協", "きょう", "Hiệp", "hợp tác", "協力", "sự hợp tác"],
  [2, "願", "ねがう", "Nguyện", "mong muốn, nguyện", "願う", "mong, cầu"],
  [3, "要", "ひつよう", "Yếu", "cần thiết", "必要", "cần thiết"],
  [3, "冷", "ひえる", "Lãnh", "lạnh, làm lạnh", "冷房", "máy lạnh"],
  [3, "蔵", "ぞう", "Tàng", "cất giữ", "冷蔵庫", "tủ lạnh"],
  [3, "凍", "とう", "Đông", "đóng băng", "冷凍庫", "tủ đông"],
  [3, "庫", "こ", "Khố", "kho, tủ", "金庫", "két sắt"],
  [3, "召", "めしあがる", "Triệu", "dùng, ăn (kính ngữ)", "召し上がる", "ăn, uống (kính ngữ)"],
  [3, "保", "ほ", "Bảo", "giữ gìn, bảo quản", "保存", "bảo quản"],
  [3, "存", "ぞん", "Tồn", "tồn tại, biết (khiêm nhường)", "ご存じ", "biết (kính ngữ)"],
  [3, "必", "かならず", "Tất", "nhất định, cần thiết", "必ず", "nhất định"],
  [3, "費", "ひ", "Phí", "chi phí", "費用", "chi phí"],
  [3, "期", "き", "Kỳ", "thời kỳ, hạn", "期間", "khoảng thời gian"],
  [3, "限", "げん", "Hạn", "giới hạn", "期限", "thời hạn"],
  [3, "製", "せい", "Chế", "sản xuất", "製品", "sản phẩm"],
  [3, "造", "つくる", "Tạo", "làm, chế tạo", "製造", "sản xuất"],
  [3, "賞", "しょう", "Thưởng", "giải thưởng", "賞金", "tiền thưởng"],
  [3, "法", "ほう", "Pháp", "phương pháp, luật", "方法", "phương pháp"],
  [3, "温", "おん", "Ôn", "ấm, nhiệt độ", "温度", "nhiệt độ"],
  [4, "砂", "さ", "Sa", "cát, đường", "砂糖", "đường"],
  [4, "塩", "しお", "Diêm", "muối", "食塩", "muối ăn"],
  [4, "油", "あぶら", "Du", "dầu", "しょう油", "nước tương"],
  [4, "緑", "みどり", "Lục", "màu xanh lá", "緑茶", "trà xanh"],
  [4, "紅", "こう", "Hồng", "đỏ, hồng", "紅茶", "hồng trà"],
  [4, "冊", "さつ", "Sách", "lượng từ cho sách", "一冊", "một quyển"],
  [4, "個", "こ", "Cá", "lượng từ cho đồ vật", "一個", "một cái"],
  [4, "枚", "まい", "Mai", "lượng từ cho vật mỏng, phẳng", "一枚", "một tấm"],
  [4, "告", "こく", "Cáo", "thông báo", "広告", "quảng cáo"],
  [4, "利", "り", "Lợi", "lợi ích, sử dụng", "利用", "sử dụng"],
  [4, "割", "わる", "Cát", "chia, tỷ lệ", "割合", "tỷ lệ"],
  [4, "倍", "ばい", "Bội", "gấp, lần", "二倍", "gấp đôi"],
  [4, "値", "ね", "Trị", "giá trị, giá", "値段", "giá cả"],
  [4, "商", "しょう", "Thương", "buôn bán, hàng hóa", "商品", "hàng hóa"],
  [4, "支", "し", "Chi", "nhánh, chi trả", "支店", "chi nhánh"],
  [4, "払", "はらう", "Phất", "trả tiền", "支払う", "thanh toán"],
  [5, "礼", "れい", "Lễ", "lễ phép, cảm ơn", "お礼", "lời cảm ơn"],
  [5, "伺", "うかがう", "Tứ", "hỏi, thăm (khiêm nhường)", "伺う", "hỏi, thăm (khiêm nhường)"],
  [5, "遅", "おそい", "Trì", "chậm, muộn", "遅刻", "đến muộn"],
  [5, "失", "しつ", "Thất", "mất, thất bại", "失礼", "thất lễ, xin phép"],
  [5, "汗", "あせ", "Hãn", "mồ hôi", "汗", "mồ hôi"],
  [5, "念", "ねん", "Niệm", "ý nghĩ, tiếc nuối", "残念", "đáng tiếc"],
  [5, "涙", "なみだ", "Lệ", "nước mắt", "涙", "nước mắt"],
  [5, "笑", "わらう", "Tiếu", "cười", "笑う", "cười"],
  [5, "調", "ちょう", "Điều", "tình trạng, điều tra", "調子", "tình trạng"],
  [5, "査", "さ", "Tra", "điều tra, kiểm tra", "調査", "điều tra"],
  [5, "移", "い", "Di", "di chuyển", "移動", "sự di chuyển"],
  [5, "難", "むずかしい", "Nan", "khó khăn", "難しい", "khó"],
  [5, "簡", "かん", "Giản", "đơn giản", "簡単", "đơn giản"],
  [5, "単", "たん", "Đơn", "đơn, một", "単語", "từ vựng"],
  [5, "感", "かん", "Cảm", "cảm nhận", "感じる", "cảm thấy"],
  [5, "想", "そう", "Tưởng", "tưởng tượng, ý nghĩ", "想像", "tưởng tượng"]
].map(([week, kanji, reading, hanViet, meaning, word, wordMeaning], index) => ({
  id: `w${week}-${index + 1}`,
  week,
  kanji,
  reading,
  hanViet,
  meaning,
  word,
  wordReading: ({
    "駐車": "ちゅうしゃ", "無料": "むりょう", "満車": "まんしゃ", "向かう": "むかう",
    "禁止": "きんし", "関心": "かんしん", "係": "かかり", "断水": "だんすい",
    "横断歩道": "よこだんほどう", "押す": "おす", "押しボタン式": "おしボタンしき",
    "信号": "しんごう", "号車": "ごうしゃ", "確かめる": "たしかめる", "確認": "かくにん",
    "飛ぶ": "とぶ", "準備": "じゅんび", "備える": "そなえる", "営業": "えいぎょう",
    "閉まる": "しまる", "案内": "あんない", "内側": "うちがわ", "予定": "よてい",
    "予約": "よやく", "禁煙": "きんえん", "本当": "ほんとう", "全部": "ぜんぶ",
    "お客さん": "おきゃくさん", "様子": "ようす", "理解": "りかい", "協力": "きょうりょく",
    "願う": "ねがう", "必要": "ひつよう", "冷房": "れいぼう", "冷蔵庫": "れいぞうこ",
    "冷凍庫": "れいとうこ", "金庫": "きんこ", "召し上がる": "めしあがる", "保存": "ほぞん",
    "ご存じ": "ごぞんじ", "必ず": "かならず", "費用": "ひよう", "期間": "きかん",
    "期限": "きげん", "製品": "せいひん", "製造": "せいぞう", "賞金": "しょうきん",
    "方法": "ほうほう", "温度": "おんど", "砂糖": "さとう", "食塩": "しょくえん",
    "しょう油": "しょうゆ", "緑茶": "りょくちゃ", "紅茶": "こうちゃ", "一冊": "いっさつ",
    "一個": "いっこ", "一枚": "いちまい", "広告": "こうこく", "利用": "りよう",
    "割合": "わりあい", "二倍": "にばい", "値段": "ねだん", "商品": "しょうひん",
    "支店": "してん", "支払う": "しはらう", "お礼": "おれい", "伺う": "うかがう",
    "遅刻": "ちこく", "失礼": "しつれい", "汗": "あせ", "残念": "ざんねん",
    "涙": "なみだ", "笑う": "わらう", "調子": "ちょうし", "調査": "ちょうさ",
    "移動": "いどう", "難しい": "むずかしい", "簡単": "かんたん", "単語": "たんご",
    "感じる": "かんじる", "想像": "そうぞう"
  })[word] || reading,
  wordMeaning,
  source: `Soumatome · Tuần ${week}`
}));

function shuffledOptions(correct, distractors) {
  const choices = [correct, ...[...new Set(distractors.filter(value => value && value !== correct))].slice(0, 3)];
  for (let index = choices.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [choices[index], choices[other]] = [choices[other], choices[index]];
  }
  return { options: choices, answer: choices.indexOf(correct) };
}

const kanjiQuizQuestions = kanjiEntries.map((entry, index) => {
  const weekEntries = kanjiEntries.filter(item => item.week === entry.week && item.id !== entry.id);
  const format = ["kanji-reading", "kanji-writing", "kanji-context"][index % 3];
  const correct = format === "kanji-reading" ? entry.wordReading
    : format === "kanji-writing" ? entry.word
      : entry.meaning;
  const distractors = weekEntries.map(item => format === "kanji-reading" ? item.wordReading
    : format === "kanji-writing" ? item.word
      : item.meaning);
  const answerSet = shuffledOptions(correct, distractors);
  const prompt = format === "kanji-reading" ? `「${entry.word}」の読み方はどれですか。`
    : format === "kanji-writing" ? `「${entry.wordReading}」を正しく書くとどれですか。`
      : `「${entry.word}」の意味に最も近いものはどれですか。`;
  return {
    id: `kanji-${entry.id}`,
    week: entry.week,
    format,
    prompt,
    options: answerSet.options,
    answer: answerSet.answer,
    explanation: `「${entry.word}」は「${entry.wordReading}」と読み、「${entry.wordMeaning}」という意味です。「${entry.kanji}」は「${entry.reading}」と読み、漢越は${entry.hanViet}です。`,
    source: entry.source
  };
});

function vocabularyEntries() {
  const entries = new Map();
  window.QUIZ_BANK.vocab.forEach(question => {
    const readings = [...question.explanation.matchAll(/([一-龯々ぁ-んァ-ヶー]+)（([ぁ-んァ-ヶー]+)）/g)];
    const readingMatch = readings.length ? readings[0] : null;
    const quotedTerm = question.prompt.match(/「([^」]+)」/);
    const term = readingMatch
      ? (readingMatch[1].match(/[一-龯々]+[ぁ-んァ-ヶー]*/g) || [readingMatch[1]]).pop()
      : quotedTerm
        ? quotedTerm[1].replace(/の正しい使い方|の意味.*|と.*|に.*$/, "").trim()
        : question.options[question.answer];
    const reading = readingMatch ? readingMatch[2] : "—";
    if (!term) return;
    const key = `${term}-${reading}`;
    if (entries.has(key)) return;
    entries.set(key, {
      term,
      reading,
      meaning: question.explanation,
      example: question.prompt,
      source: question.source
    });
  });
  return [...entries.values()].sort((a, b) => a.term.localeCompare(b.term, "ja"));
}

function grammarEntries() {
  const entries = new Map();
  window.QUIZ_BANK.grammar.forEach(question => {
    if (!Number.isInteger(question.structure) || entries.has(question.structure)) return;
    const selected = question.options[question.answer];
    const example = question.prompt.replace(/（[^）]*）|\([^)]+\)/, `「${selected}」`);
    entries.set(question.structure, {
      term: `Cấu trúc ${question.structure}`,
      form: selected,
      meaning: question.explanation,
      example,
      source: question.source
    });
  });
  return [...entries.values()].sort((a, b) => Number(a.term.match(/\d+/)[0]) - Number(b.term.match(/\d+/)[0]));
}

window.KANJI_STUDY_LIST = kanjiEntries;
window.KANJI_WEEK_QUESTIONS = kanjiQuizQuestions;
window.STUDY_LISTS = {
  kanji: kanjiEntries,
  vocab: vocabularyEntries(),
  grammar: grammarEntries()
};
window.QUIZ_BANK.kanji.push(...kanjiQuizQuestions);
