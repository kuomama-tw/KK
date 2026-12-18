const GAME_DATA = {
  rsvp: {
    chunks: [
      "Many students", "stay up late", "before exams", "to memorize", "more facts.",
      "However,", "sleep scientists", "say this habit", "actually hurts", "memory.",
      "During deep sleep,", "our brain", "organizes information", "we learned", "during the day.",
      "A study showed", "that students", "who slept", "eight hours", "scored higher",
      "than those", "who studied", "all night.", "So tonight,", "turn off", "your phone", "and get", "enough rest!"
    ],
    questions: [
      {
        q: "What is the main idea of the passage?",
        opts: [
          "Studying all night is the best way to pass exams.",
          "Getting enough sleep helps students remember better.",
          "Phones should be used to take notes before sleep."
        ],
        ans: 1,
        exp: "睡眠能幫助大腦整理白天學到的資訊，睡滿 8 小時成績更高。"
      },
      {
        q: "According to the passage, what happens during deep sleep?",
        opts: [
          "The brain forgets difficult English words.",
          "The brain organizes information learned during the day.",
          "Students wake up to check their phones."
        ],
        ans: 1,
        exp: "文中提到深層睡眠時，大腦會整理白天學習的資訊。"
      }
    ]
  },
  cloze: [
    {
      sentence: "It started raining heavily; ______, the outdoor concert was canceled.",
      opts: ["therefore", "however", "for example"],
      ans: 0,
      exp: "前因後果（下大雨 -> 取消），應選 therefore（因此）。"
    },
    {
      sentence: "The movie was a bit long, ______ I still enjoyed the ending very much.",
      opts: ["because", "but", "unless"],
      ans: 1,
      exp: "前後語氣轉折，應選 but。"
    },
    {
      sentence: "To protect the ocean, we should ______ using single-use plastic bags.",
      opts: ["avoid", "continue", "celebrate"],
      ans: 0,
      exp: "為了保護海洋，應避免（avoid）使用一次性塑膠袋。"
    },
    {
      sentence: "Sarah practiced every morning; ______, she won first place.",
      opts: ["instead", "otherwise", "as a result"],
      ans: 2,
      exp: "努力練習的結果是贏得第一名，應選 as a result。"
    },
    {
      sentence: "______ he was very tired, he helped his sister finish her project.",
      opts: ["Although", "Because", "Since"],
      ans: 0,
      exp: "讓步轉折（雖然累，但仍幫忙），應選 Although。"
    }
  ],
  tower: [
    {
      title: "[1F 圖書館密室]",
      passage: "A note says: \"The key is in the book NOT borrowed for ten years. Do not touch the red dictionary—it triggers the alarm.\"",
      opts: [
        "Open the red dictionary right away.",
        "Check the oldest untouched book on the shelf.",
        "Turn on the library alarm to call for help."
      ],
      ans: 1,
      exp: "鑰匙藏在十年沒被借過的書裡，且不要碰紅色字典。"
    },
    {
      title: "[2F 氣象站警報]",
      passage: "\"Warning! Wind speed reached 120 km/h and heavy rain hits at 6 PM. All fishing boats must return to the harbor immediately.\"",
      opts: [
        "Tell boats to stay out at sea until midnight.",
        "Guide all fishing boats back to the harbor now.",
        "Announce it is a great day for swimming."
      ],
      ans: 1,
      exp: "警報要求所有漁船立即返港（return to the harbor）。"
    },
    {
      title: "[3F 實驗室密碼]",
      passage: "\"Mix Liquid A with Liquid B only AFTER the temperature drops below 20C. If it is still hot, add ice first.\"",
      opts: [
        "Mix Liquid A and B immediately while hot.",
        "Add ice to cool below 20C before mixing.",
        "Throw away Liquid B and drink Liquid A."
      ],
      ans: 1,
      exp: "溫度需降到 20C 以下才能混合，太熱要先加冰塊。"
    },
    {
      title: "[4F 機場廣播]",
      passage: "\"Flight 204 to Tokyo: your gate changed from Gate 12 to Gate 28 due to maintenance. Boarding begins in 15 minutes.\"",
      opts: [
        "Wait at Gate 12 for another hour.",
        "Walk quickly to Gate 28 to board the plane.",
        "Cancel the ticket because the flight is gone."
      ],
      ans: 1,
      exp: "登機門從 12 號改到 28 號，15 分鐘後開始登機。"
    },
    {
      title: "[5F 塔頂最終試煉]",
      passage: "\"The final door only opens when you choose the healthy habit that improves BOTH focus and long-term memory.\"",
      opts: [
        "Skipping breakfast and drinking energy drinks.",
        "Getting regular exercise and enough sleep.",
        "Checking social media every five minutes."
      ],
      ans: 1,
      exp: "規律運動與充足睡眠能同時提升專注力與長期記憶！"
    }
  ]
};

const STORAGE_KEY = "speed_read_arena_leaderboard_v1";
let state = "intro"; // intro | leaderboard | rsvp_play | rsvp_quiz | cloze | tower | end
let prevState = "intro";
let playerName = "";
let nameInput;

let score = 0;
let combo = 0;
let maxCombo = 0;
let rsvpWpm = 180;
let rsvpPlaying = false;
let rsvpIndex = 0;
let rsvpLastSwitch = 0;
let rsvpQIdx = 0;
let clozeIdx = 0;
let clozeTimeLeft = 12;
let towerIdx = 0;
let towerHearts = 3;
let towerTimeLeft = 20;
let answered = false;
let selectedOpt = -1;
let lastCorrect = false;
let feedbackText = "";
let buttons = [];
let leaderboard = [];
let hasSavedCurrentRun = false;

function setup() {
  let cnv = createCanvas(800, 560);
  textFont("sans-serif");
  loadLeaderboard();

  nameInput = createInput("");
  nameInput.attribute("placeholder", "輸入班級與姓名 (例: 101 王小明)");
  nameInput.size(260, 34);
  nameInput.style("font-size", "14px");
  nameInput.style("padding", "4px 10px");
  nameInput.style("border-radius", "8px");
  nameInput.style("border", "1.5px solid #38bdf8");
  nameInput.style("background", "#0f172a");
  nameInput.style("color", "#f8fafc");
  nameInput.style("outline", "none");
  positionInput(cnv);
}

function positionInput(cnv) {
  let cnvRect = cnv.elt.getBoundingClientRect();
  nameInput.position(cnvRect.left + width / 2 - 140, cnvRect.top + 372);
}

function draw() {
  background(15, 23, 42);
  buttons = [];

  if (state === "intro") {
    nameInput.show();
    let cnvRect = document.querySelector("canvas").getBoundingClientRect();
    nameInput.position(cnvRect.left + width / 2 - 140, cnvRect.top + 372);
  } else {
    nameInput.hide();
  }

  drawHeader();

  let dt = deltaTime / 1000;
  if (state === "cloze" && !answered) {
    clozeTimeLeft = max(0, clozeTimeLeft - dt);
    if (clozeTimeLeft === 0) handleTimeout("cloze");
  }
  if (state === "tower" && !answered) {
    towerTimeLeft = max(0, towerTimeLeft - dt);
    if (towerTimeLeft === 0) handleTimeout("tower");
  }

  if (state === "intro") drawIntro();
  else if (state === "leaderboard") drawLeaderboard();
  else if (state === "rsvp_play") drawRSVPPlay();
  else if (state === "rsvp_quiz") drawRSVPQuiz();
  else if (state === "cloze") drawCloze();
  else if (state === "tower") drawTower();
  else if (state === "end") drawEnd();

  let hovering = buttons.some(b => isOver(b));
  cursor(hovering ? HAND : ARROW);
}

function drawHeader() {
  fill(30, 41, 59);
  noStroke();
  rect(20, 16, width - 40, 54, 12);

  fill(248, 250, 252);
  textAlign(LEFT, CENTER);
  textSize(18);
  textStyle(BOLD);
  text("Speed Read Arena | 閱讀速度混搭闖關", 38, 43);

  if (state !== "leaderboard") {
    addButton(width - 310, 26, 98, 34, "排行榜", "normal", () => {
      prevState = state;
      state = "leaderboard";
    });
  }

  textAlign(RIGHT, CENTER);
  textSize(15);
  fill(56, 189, 248);
  text("總分: " + score + "  連擊: " + combo, width - 38, 43);

  const stages = ["1. RSVP 閃讀", "2. 意群填空衝刺", "3. 閱讀爬塔解謎"];
  let activeIdx = state.startsWith("rsvp") ? 0 : state === "cloze" ? 1 : state === "tower" ? 2 : state === "end" ? 3 : -1;
  let w = (width - 60) / 3;
  for (let i = 0; i < 3; i++) {
    let x = 20 + i * (w + 10);
    if (i < activeIdx) {
      fill(20, 83, 45);
      stroke(34, 197, 94);
    } else if (i === activeIdx) {
      fill(12, 74, 110);
      stroke(56, 189, 248);
    } else {
      fill(30, 41, 59);
      stroke(71, 85, 105);
    }
    strokeWeight(1.5);
    rect(x, 82, w, 32, 8);
    noStroke();
    fill(i <= activeIdx ? 255 : 148, i <= activeIdx ? 255 : 163, i <= activeIdx ? 255 : 184);
    textAlign(CENTER, CENTER);
    textSize(13);
    text(stages[i], x + w / 2, 98);
  }
}

function drawIntro() {
  drawCard(20, 128, width - 40, 410);
  fill(248, 250, 252);
  textAlign(CENTER, TOP);
  textSize(24);
  textStyle(BOLD);
  text("準備好挑戰你的英文閱讀速度了嗎？", width / 2, 156);

  textStyle(NORMAL);
  textSize(14);
  fill(203, 213, 225);
  text("個人闖關（約 5-8 分鐘）｜完成後成績將自動登上本機排行榜", width / 2, 192);

  const cards = [
    ["第一關：RSVP 閃讀", "文字在中央快速閃現，\n戒掉逐字默念與回讀。"],
    ["第二關：意群填空衝刺", "限時 12 秒判斷轉折詞\n與語意，累積連擊加分！"],
    ["第三關：閱讀爬塔解謎", "限時 20 秒讀完線索，\n答對突破 5 層高塔。"]
  ];
  let cw = 224;
  for (let i = 0; i < 3; i++) {
    let x = 44 + i * (cw + 16);
    fill(15, 23, 42);
    stroke(51, 65, 85);
    strokeWeight(1);
    rect(x, 228, cw, 114, 12);
    noStroke();
    fill(56, 189, 248);
    textSize(15);
    textStyle(BOLD);
    textAlign(CENTER, TOP);
    text(cards[i][0], x + cw / 2, 250);
    fill(203, 213, 225);
    textSize(13);
    textStyle(NORMAL);
    text(cards[i][1], x + cw / 2, 282);
  }

  fill(148, 163, 184);
  textSize(13);
  textAlign(CENTER, TOP);
  text("請輸入挑戰者姓名（可選）：", width / 2, 352);

  addButton(width / 2 - 110, 434, 220, 48, "開始闖關挑戰", "primary", () => {
    let raw = nameInput.value().trim();
    playerName = raw.length > 0 ? raw : "匿名挑戰者";
    resetAll();
    state = "rsvp_play";
  });
}

function drawLeaderboard() {
  drawCard(20, 128, width - 40, 410);
  fill(248, 250, 252);
  textAlign(LEFT, TOP);
  textSize(22);
  textStyle(BOLD);
  text("排行榜（Top 8 本機紀錄）", 44, 152);

  addButton(width - 250, 148, 100, 34, "清除紀錄", "normal", () => {
    leaderboard = [];
    localStorage.removeItem(STORAGE_KEY);
  });

  addButton(width - 140, 148, 96, 34, "返回", "primary", () => {
    state = prevState || "intro";
  });

  // 表頭
  fill(15, 23, 42);
  noStroke();
  rect(44, 198, width - 88, 34, 8);
  fill(148, 163, 184);
  textSize(13);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  text("名次", 84, 215);
  textAlign(LEFT, CENTER);
  text("姓名", 140, 215);
  textAlign(CENTER, CENTER);
  text("總分", 450, 215);
  text("最高連擊", 570, 215);
  text("評級", 690, 215);

  if (leaderboard.length === 0) {
    fill(148, 163, 184);
    textSize(16);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);
    text("目前還沒有紀錄，快去完成一場闖關吧！", width / 2, 340);
    return;
  }

  let rows = leaderboard.slice(0, 8);
  rows.forEach((entry, idx) => {
    let y = 240 + idx * 35;
    fill(idx % 2 === 0 ? color(30, 41, 59) : color(23, 33, 50));
    rect(44, y, width - 88, 31, 6);

    textStyle(BOLD);
    textSize(13);
    textAlign(CENTER, CENTER);
    if (idx === 0) fill(250, 204, 21);
    else if (idx === 1) fill(226, 232, 240);
    else if (idx === 2) fill(251, 146, 60);
    else fill(148, 163, 184);
    text("#" + (idx + 1), 84, y + 16);

    fill(248, 250, 252);
    textStyle(NORMAL);
    textAlign(LEFT, CENTER);
    text(entry.name, 140, y + 16);

    textAlign(CENTER, CENTER);
    fill(56, 189, 248);
    textStyle(BOLD);
    text(entry.score, 450, y + 16);

    fill(203, 213, 225);
    textStyle(NORMAL);
    text(entry.maxCombo, 570, y + 16);

    fill(34, 197, 94);
    textStyle(BOLD);
    text(entry.rank, 690, y + 16);
  });
}

function drawRSVPPlay() {
  drawCard(20, 128, width - 40, 410);
  fill(248, 250, 252);
  textAlign(LEFT, TOP);
  textSize(20);
  textStyle(BOLD);
  text("第一關：RSVP 閃讀挑戰  (" + playerName + ")", 44, 152);

  textSize(14);
  textStyle(NORMAL);
  fill(148, 163, 184);
  text("選擇速度（WPM），點擊「開始播放短文」後專注看螢幕中央：", 44, 182);

  const speeds = [180, 240, 300];
  speeds.forEach((spd, idx) => {
    let style = rsvpWpm === spd ? "selected" : "normal";
    addButton(44 + idx * 145, 212, 132, 36, spd + " WPM", style, () => {
      if (!rsvpPlaying) rsvpWpm = spd;
    });
  });

  fill(2, 6, 23);
  stroke(56, 189, 248, 140);
  strokeWeight(2);
  rect(44, 268, width - 88, 145, 14);

  const chunks = GAME_DATA.rsvp.chunks;
  let displayStr = "準備好了嗎？";
  if (rsvpPlaying) {
    let intervalMs = max(260, Math.round((60000 / rsvpWpm) * 1.8));
    if (millis() - rsvpLastSwitch > intervalMs) {
      rsvpIndex++;
      rsvpLastSwitch = millis();
      if (rsvpIndex >= chunks.length) {
        rsvpPlaying = false;
        rsvpQIdx = 0;
        answered = false;
        state = "rsvp_quiz";
        return;
      }
    }
    displayStr = chunks[rsvpIndex];
  }

  noStroke();
  fill(248, 250, 252);
  textAlign(CENTER, CENTER);
  textSize(36);
  textStyle(BOLD);
  text(displayStr, width / 2, 340);

  let prog = rsvpPlaying ? (rsvpIndex + 1) / chunks.length : 0;
  drawProgressBar(44, 428, width - 88, 10, prog, color(56, 189, 248));

  if (!rsvpPlaying) {
    addButton(width / 2 - 110, 456, 220, 48, "開始播放短文", "primary", () => {
      rsvpPlaying = true;
      rsvpIndex = 0;
      rsvpLastSwitch = millis();
    });
  } else {
    fill(148, 163, 184);
    textSize(14);
    textStyle(NORMAL);
    text("播放中... " + (rsvpIndex + 1) + " / " + chunks.length, width / 2, 478);
  }
}

function drawRSVPQuiz() {
  const item = GAME_DATA.rsvp.questions[rsvpQIdx];
  drawCard(20, 128, width - 40, 410);
  fill(248, 250, 252);
  textAlign(LEFT, TOP);
  textSize(19);
  textStyle(BOLD);
  text("第一關測驗 (Q" + (rsvpQIdx + 1) + " / " + GAME_DATA.rsvp.questions.length + ")", 44, 150);

  drawPassageBox(44, 186, width - 88, 66, item.q, 16);

  item.opts.forEach((opt, idx) => {
    let style = getOptionStyle(idx, item.ans);
    addButton(44, 268 + idx * 54, width - 88, 44, opt, style, () => {
      if (answered) return;
      submitAnswer(idx, item.ans, 100, item.exp);
    }, true);
  });

  if (answered) {
    drawFeedbackBox(44, 434, width - 88, 42, feedbackText, lastCorrect);
    let label = rsvpQIdx < GAME_DATA.rsvp.questions.length - 1 ? "下一題" : "進入第二關";
    addButton(width - 230, 484, 186, 40, label, "primary", () => {
      answered = false;
      if (rsvpQIdx < GAME_DATA.rsvp.questions.length - 1) {
        rsvpQIdx++;
      } else {
        clozeIdx = 0;
        clozeTimeLeft = 12;
        state = "cloze";
      }
    });
  }
}

function drawCloze() {
  const item = GAME_DATA.cloze[clozeIdx];
  drawCard(20, 128, width - 40, 410);
  fill(248, 250, 252);
  textAlign(LEFT, TOP);
  textSize(20);
  textStyle(BOLD);
  text("第二關：意群填空衝刺 (" + (clozeIdx + 1) + " / " + GAME_DATA.cloze.length + ")", 44, 150);

  fill(clozeTimeLeft <= 4 ? color(239, 68, 68) : color(245, 158, 11));
  textAlign(RIGHT, TOP);
  textSize(18);
  text(clozeTimeLeft.toFixed(1) + "s", width - 44, 152);

  drawProgressBar(44, 184, width - 88, 8, clozeTimeLeft / 12, clozeTimeLeft <= 4 ? color(239, 68, 68) : color(245, 158, 11));
  drawPassageBox(44, 206, width - 88, 76, item.sentence, 16);

  item.opts.forEach((opt, idx) => {
    let style = getOptionStyle(idx, item.ans);
    addButton(44, 296 + idx * 50, width - 88, 42, opt, style, () => {
      if (answered) return;
      submitAnswer(idx, item.ans, 100 + round(clozeTimeLeft * 5), item.exp);
    }, true);
  });

  if (answered) {
    drawFeedbackBox(44, 450, width - 88, 38, feedbackText, lastCorrect);
    let label = clozeIdx < GAME_DATA.cloze.length - 1 ? "下一題" : "進入第三關";
    addButton(width - 230, 494, 186, 36, label, "primary", () => {
      answered = false;
      if (clozeIdx < GAME_DATA.cloze.length - 1) {
        clozeIdx++;
        clozeTimeLeft = 12;
      } else {
        towerIdx = 0;
        towerHearts = 3;
        towerTimeLeft = 20;
        state = "tower";
      }
    });
  }
}

function drawTower() {
  const item = GAME_DATA.tower[towerIdx];
  drawCard(20, 128, width - 40, 410);
  fill(248, 250, 252);
  textAlign(LEFT, TOP);
  textSize(20);
  textStyle(BOLD);
  text("第三關：爬塔解謎 " + item.title, 44, 150);

  textAlign(RIGHT, TOP);
  textSize(16);
  fill(248, 113, 113);
  text("HP: " + towerHearts + "/3", width - 120, 152);
  fill(towerTimeLeft <= 5 ? color(239, 68, 68) : color(245, 158, 11));
  text(towerTimeLeft.toFixed(1) + "s", width - 44, 152);

  drawProgressBar(44, 184, width - 88, 8, towerTimeLeft / 20, towerTimeLeft <= 5 ? color(239, 68, 68) : color(56, 189, 248));
  drawPassageBox(44, 204, width - 88, 86, item.passage, 15);

  item.opts.forEach((opt, idx) => {
    let style = getOptionStyle(idx, item.ans);
    addButton(44, 302 + idx * 48, width - 88, 40, opt, style, () => {
      if (answered) return;
      submitAnswer(idx, item.ans, 150 + round(towerTimeLeft * 5), item.exp, true);
    }, true);
  });

  if (answered) {
    drawFeedbackBox(44, 450, width - 88, 38, feedbackText, lastCorrect);
    let endNow = towerHearts <= 0 || towerIdx >= GAME_DATA.tower.length - 1;
    let label = endNow ? "查看最終成績" : "前往下一層";
    addButton(width - 230, 494, 186, 36, label, "primary", () => {
      answered = false;
      if (endNow) {
        saveCurrentRun();
        state = "end";
      } else {
        towerIdx++;
        towerTimeLeft = 20;
      }
    });
  }
}

function drawEnd() {
  drawCard(20, 128, width - 40, 410);
  fill(248, 250, 252);
  textAlign(CENTER, TOP);
  textSize(28);
  textStyle(BOLD);
  text(towerHearts > 0 ? "恭喜成功登頂！" : "挑戰結束，再接再厲！", width / 2, 160);

  fill(148, 163, 184);
  textSize(15);
  textStyle(NORMAL);
  text("挑戰者：" + playerName + "（成績已自動加入排行榜）", width / 2, 202);

  let rank = getRank(score);
  const stats = [
    ["總分", score],
    ["最高連擊", maxCombo],
    ["閱讀評級", rank]
  ];
  let bw = 180;
  for (let i = 0; i < 3; i++) {
    let x = 110 + i * (bw + 20);
    fill(15, 23, 42);
    stroke(51, 65, 85);
    rect(x, 240, bw, 110, 12);
    noStroke();
    fill(148, 163, 184);
    textSize(14);
    textStyle(NORMAL);
    text(stats[i][0], x + bw / 2, 265);
    fill(56, 189, 248);
    textSize(32);
    textStyle(BOLD);
    text(stats[i][1], x + bw / 2, 299);
  }

  addButton(width / 2 - 205, 398, 190, 48, "查看排行榜", "normal", () => {
    prevState = "end";
    state = "leaderboard";
  });

  addButton(width / 2 + 15, 398, 190, 48, "再挑戰一次", "primary", () => {
    state = "intro";
  });
}

function getRank(s) {
  if (s >= 1600) return "S";
  if (s >= 1200) return "A";
  if (s >= 800) return "B+";
  return "B";
}

function loadLeaderboard() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    leaderboard = raw ? JSON.parse(raw) : [];
  } catch (e) {
    leaderboard = [];
  }
}

function saveCurrentRun() {
  if (hasSavedCurrentRun) return;
  hasSavedCurrentRun = true;
  leaderboard.push({
    name: playerName || "匿名挑戰者",
    score: score,
    maxCombo: maxCombo,
    rank: getRank(score),
    time: Date.now()
  });
  leaderboard.sort((a, b) => b.score - a.score || b.maxCombo - a.maxCombo);
  leaderboard = leaderboard.slice(0, 20);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leaderboard));
  } catch (e) {
    // 忽略隱私模式儲存限制
  }
}

function shuffleAllQuestions() {
  const shuffleItem = (item) => {
    const correctText = item.opts[item.ans];
    const shuffled = item.opts.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    item.opts = shuffled;
    item.ans = shuffled.indexOf(correctText);
  };

  GAME_DATA.rsvp.questions.forEach(shuffleItem);
  GAME_DATA.cloze.forEach(shuffleItem);
  GAME_DATA.tower.forEach(shuffleItem);
}

function resetAll() {
  score = 0;
  combo = 0;
  maxCombo = 0;
  rsvpPlaying = false;
  rsvpQIdx = 0;
  clozeIdx = 0;
  towerIdx = 0;
  towerHearts = 3;
  answered = false;
  hasSavedCurrentRun = false;
  shuffleAllQuestions();
}

function submitAnswer(idx, correctIdx, pts, exp, isTower = false) {
  answered = true;
  selectedOpt = idx;
  if (idx === correctIdx) {
    lastCorrect = true;
    combo++;
    if (combo > maxCombo) maxCombo = combo;
    let bonus = combo >= 3 ? 20 : 0;
    score += pts + bonus;
    feedbackText = "答對了！+" + (pts + bonus) + " 分 | " + exp;
  } else {
    lastCorrect = false;
    combo = 0;
    if (isTower) towerHearts = max(0, towerHearts - 1);
    feedbackText = "答錯囉。" + exp;
  }
}

function handleTimeout(mode) {
  answered = true;
  selectedOpt = -1;
  lastCorrect = false;
  combo = 0;
  if (mode === "cloze") {
    feedbackText = "時間到！" + GAME_DATA.cloze[clozeIdx].exp;
  } else {
    towerHearts = max(0, towerHearts - 1);
    feedbackText = "時間到，HP-1！" + GAME_DATA.tower[towerIdx].exp;
  }
}

function getOptionStyle(idx, ansIdx) {
  if (!answered) return "option";
  if (idx === ansIdx) return "correct";
  if (idx === selectedOpt) return "wrong";
  return "option";
}

function drawCard(x, y, w, h) {
  fill(30, 41, 59);
  stroke(51, 65, 85);
  strokeWeight(1);
  rect(x, y, w, h, 16);
  noStroke();
}

function drawPassageBox(x, y, w, h, txt, fSize) {
  fill(15, 23, 42);
  stroke(51, 65, 85);
  strokeWeight(1);
  rect(x, y, w, h, 10);
  noStroke();
  fill(248, 250, 252);
  textAlign(LEFT, CENTER);
  textSize(fSize);
  textStyle(NORMAL);
  text(txt, x + 16, y + 6, w - 32, h - 12);
}

function drawFeedbackBox(x, y, w, h, txt, ok) {
  fill(ok ? color(20, 83, 45, 210) : color(127, 29, 29, 210));
  stroke(ok ? color(34, 197, 94) : color(239, 68, 68));
  strokeWeight(1);
  rect(x, y, w, h, 8);
  noStroke();
  fill(248, 250, 252);
  textAlign(LEFT, CENTER);
  textSize(13);
  text(txt, x + 14, y + h / 2);
}

function drawProgressBar(x, y, w, h, ratio, col) {
  fill(15, 23, 42);
  noStroke();
  rect(x, y, w, h, 99);
  fill(col);
  rect(x, y, max(0, min(1, ratio)) * w, h, 99);
}

function addButton(x, y, w, h, label, style, onClick, alignLeft = false) {
  let b = { x, y, w, h, onClick };
  buttons.push(b);
  let over = isOver(b);

  if (style === "primary") {
    fill(over ? color(14, 165, 233) : color(2, 132, 199));
    noStroke();
  } else if (style === "selected") {
    fill(56, 189, 248);
    noStroke();
  } else if (style === "correct") {
    fill(20, 83, 45);
    stroke(34, 197, 94);
    strokeWeight(2);
  } else if (style === "wrong") {
    fill(127, 29, 29);
    stroke(239, 68, 68);
    strokeWeight(2);
  } else if (style === "option") {
    fill(over ? color(30, 58, 95) : color(15, 23, 42));
    stroke(over ? color(56, 189, 248) : color(71, 85, 105));
    strokeWeight(1.5);
  } else {
    fill(over ? color(71, 85, 105) : color(51, 65, 85));
    noStroke();
  }

  rect(x, y, w, h, 9);
  noStroke();
  fill(style === "selected" ? color(15, 23, 42) : color(248, 250, 252));
  textSize(14);
  textStyle(style === "primary" || style === "selected" ? BOLD : NORMAL);
  if (alignLeft) {
    textAlign(LEFT, CENTER);
    text(label, x + 16, y + h / 2);
  } else {
    textAlign(CENTER, CENTER);
    text(label, x + w / 2, y + h / 2);
  }
}

function isOver(b) {
  return mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h;
}

function mousePressed() {
  for (let b of buttons) {
    if (isOver(b)) {
      b.onClick();
      break;
    }
  }
}