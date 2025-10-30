// 全域變數
let table; // 儲存 CSV 檔案的 p5.Table 物件
let questions = []; // 儲存解析後的題目物件陣列
let currentQuestionIndex = 0; // 當前題目索引
let score = 0; // 分數
let quizState = 'LOADING'; // 測驗狀態：LOADING, QUIZ, RESULT
let selectedOption = null; // 當前選中的選項 (A, B, C)
let resultAnimationTimer = 0; // 結果動畫計時器
let correctClicks = []; // 用於游標點擊特效

// 顏色設定
const COLOR_PRIMARY = '#4CAF50'; // 主要綠色
const COLOR_ACCENT = '#FFC107'; // 輔助黃色
const COLOR_BACKGROUND = '#282c34';
const COLOR_TEXT = '#ffffff';

// --- 階段 1: 載入資料 (preload) ---
function preload() {
  // 使用 loadTable() 讀取 CSV 檔案
  // 'csv' 告訴 p5.js 這是 CSV 格式
  // 'header' 告訴 p5.js 第一行是標題 (欄位名稱)
  table = loadTable('questions.csv', 'csv', 'header');
}

// --- 階段 2: 初始化 (setup) ---
function setup() {
  createCanvas(800, 600);
  textAlign(CENTER, CENTER);
  textSize(24);
  noStroke();
  
  // 解析 CSV 資料
  parseQuestions();
  
  if (questions.length > 0) {
    quizState = 'QUIZ'; // 載入成功，進入測驗狀態
  } else {
    quizState = 'ERROR'; // 載入失敗或無題目
  }
}

// 解析 p5.Table 為自定義的 questions 陣列
function parseQuestions() {
  let rows = table.getRows();
  for (let r = 0; r < rows.length; r++) {
    questions.push({
      question: rows[r].getString('question'),
      options: {
        A: rows[r].getString('optionA'),
        B: rows[r].getString('optionB'),
        C: rows[r].getString('optionC')
      },
      answer: rows[r].getString('answer')
    });
  }
}

// --- 階段 3: 繪圖迴圈 (draw) ---
function draw() {
  background(COLOR_BACKGROUND);
  
  // 游標追蹤特效 (全局特效)
  drawCursorTrail();
  
  switch (quizState) {
    case 'LOADING':
      drawLoadingScreen();
      break;
    case 'QUIZ':
      drawQuizScreen();
      break;
    case 'RESULT':
      drawResultScreen();
      break;
    case 'ERROR':
      drawErrorScreen();
      break;
  }
}

// --- 測驗狀態繪圖函式 ---

function drawLoadingScreen() {
  fill(COLOR_TEXT);
  text('載入中...', width / 2, height / 2);
}

function drawErrorScreen() {
  fill(255, 0, 0); // 紅色錯誤訊息
  text('錯誤：無法載入或解析題庫。', width / 2, height / 2);
}

function drawQuizScreen() {
  let q = questions[currentQuestionIndex];
  
  // 顯示題目編號和分數
  fill(COLOR_TEXT);
  textSize(20);
  text(`第 ${currentQuestionIndex + 1} 題 / 共 ${questions.length} 題 | 分數: ${score}`, width / 2, 50);

  // 顯示題目
  textSize(28);
  text(q.question, width / 2, 150);

  // 顯示選項
  let optionKeys = ['A', 'B', 'C'];
  let y_start = 280;
  let optionHeight = 60;
  let spacing = 20;

  for (let i = 0; i < optionKeys.length; i++) {
    let key = optionKeys[i];
    let y = y_start + i * (optionHeight + spacing);
    
    // 判斷是否在選項區域內
    let isHover = mouseX > width / 4 && mouseX < width * 3 / 4 &&
                  mouseY > y && mouseY < y + optionHeight;
                  
    // 繪製選項方塊
    let boxColor = color(COLOR_PRIMARY);
    if (selectedOption === key) {
      boxColor = color(COLOR_ACCENT); // 選中特效
    } else if (isHover) {
      boxColor.setAlpha(180); // 懸停特效
    }
    
    fill(boxColor);
    rect(width / 4, y, width / 2, optionHeight, 10); // 圓角矩形

    // 繪製選項文字
    fill(COLOR_TEXT);
    textSize(24);
    text(`${key}. ${q.options[key]}`, width / 2, y + optionHeight / 2);
  }
}

function drawResultScreen() {
  // 計算最終成績百分比
  let percentage = (score / questions.length) * 100;
  
  // 動畫計時，讓畫面停留一段時間
  resultAnimationTimer++;
  
  // 根據成績顯示不同動畫
  if (percentage >= 80) {
    // 稱讚動畫 (例如：粒子爆發)
    drawPraiseAnimation();
    fill(COLOR_ACCENT);
    textSize(36);
    text(`太棒了！你的成績是 ${score}/${questions.length} (${nfc(percentage, 1)}%)`, width / 2, 150);
  } else if (percentage >= 50) {
    // 鼓勵動畫 (例如：緩慢上升的泡泡)
    drawEncouragementAnimation();
    fill(COLOR_PRIMARY);
    textSize(32);
    text(`不錯喔！你的成績是 ${score}/${questions.length} (${nfc(percentage, 1)}%)`, width / 2, 150);
  } else {
    // 再加油動畫 (例如：簡單的提示文字)
    fill(255, 100, 100);
    textSize(30);
    text(`別氣餒，再多努力！你的成績是 ${score}/${questions.length} (${nfc(percentage, 1)}%)`, width / 2, 150);
  }
  
  fill(COLOR_TEXT);
  textSize(24);
  text('點擊重新開始', width / 2, height - 50);
}

// --- 特效函式 ---

// 游標追蹤特效
function drawCursorTrail() {
  // 每隔一段時間在滑鼠位置產生一個小圓圈
  if (frameCount % 3 === 0) {
    correctClicks.push({ x: mouseX, y: mouseY, size: 10, alpha: 255 });
  }
  
  // 繪製並更新圓圈
  for (let i = correctClicks.length - 1; i >= 0; i--) {
    let p = correctClicks[i];
    
    // 顏色和透明度
    fill(255, 255, 255, p.alpha);
    circle(p.x, p.y, p.size);
    
    // 逐漸消失和縮小
    p.alpha -= 10;
    p.size -= 0.5;
    
    // 移除已消失的圓圈
    if (p.alpha <= 0 || p.size <= 0) {
      correctClicks.splice(i, 1);
    }
  }
}

// 稱讚動畫：粒子爆發 (簡化版)
function drawPraiseAnimation() {
  // 在中心點持續生成小的、快速散開的粒子
  for(let i = 0; i < 5; i++) {
    correctClicks.push({ 
      x: width / 2, 
      y: height / 2, 
      vx: random(-5, 5), 
      vy: random(-5, 5), 
      size: random(5, 15), 
      alpha: 255,
      type: 'praise' // 區分粒子類型
    });
  }
  
  for (let i = correctClicks.length - 1; i >= 0; i--) {
    let p = correctClicks[i];
    if (p.type === 'praise') {
      fill(255, 215, 0, p.alpha); // 金色
      circle(p.x, p.y, p.size);
      
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1; // 輕微重力
      p.alpha -= 5;
      
      if (p.alpha <= 0) {
        correctClicks.splice(i, 1);
      }
    }
  }
}

// 鼓勵動畫：緩慢上升的泡泡 (簡化版)
function drawEncouragementAnimation() {
  // 隨機生成緩慢上升的泡泡
  if (frameCount % 10 === 0) {
     correctClicks.push({
      x: random(width), 
      y: height, 
      vy: random(-0.5, -2), 
      size: random(10, 30), 
      alpha: 150,
      type: 'encourage' // 區分粒子類型
    });
  }
  
  for (let i = correctClicks.length - 1; i >= 0; i--) {
    let p = correctClicks[i];
    if (p.type === 'encourage') {
      fill(173, 216, 230, p.alpha); // 淺藍色
      circle(p.x, p.y, p.size);
      
      p.y += p.vy;
      p.alpha -= 0.5;
      
      if (p.y < 0 || p.alpha <= 0) {
        correctClicks.splice(i, 1);
      }
    }
  }
}

// --- 使用者互動函式 ---

// 處理滑鼠點擊
function mousePressed() {
  if (quizState === 'QUIZ') {
    handleOptionSelection();
  } else if (quizState === 'RESULT') {
    // 點擊重新開始
    resetQuiz();
  }
}

// 處理選項點擊邏輯
function handleOptionSelection() {
  let q = questions[currentQuestionIndex];
  let optionKeys = ['A', 'B', 'C'];
  let y_start = 280;
  let optionHeight = 60;
  let spacing = 20;
  
  for (let i = 0; i < optionKeys.length; i++) {
    let key = optionKeys[i];
    let y = y_start + i * (optionHeight + spacing);
    
    // 檢查點擊是否在選項區域內
    if (mouseX > width / 4 && mouseX < width * 3 / 4 &&
        mouseY > y && mouseY < y + optionHeight) {
      
      // 選項被選中
      selectedOption = key;
      
      // 延遲後檢查答案並進入下一題
      setTimeout(() => {
        checkAnswer(key, q.answer);
        nextQuestion();
      }, 500); // 暫停 0.5 秒讓選中特效可見
      
      return; // 處理完畢
    }
  }
}

// 檢查答案並更新分數
function checkAnswer(selected, correct) {
  if (selected === correct) {
    score++;
    // 可在此處添加點擊正確的特效
    console.log("正確！");
  } else {
    console.log("錯誤！");
  }
}

// 進入下一題或顯示結果
function nextQuestion() {
  currentQuestionIndex++;
  selectedOption = null; // 清除選項選中狀態
  
  if (currentQuestionIndex >= questions.length) {
    quizState = 'RESULT'; // 測驗結束
    resultAnimationTimer = 0; // 重置計時器
  }
}

// 重置測驗
function resetQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  selectedOption = null;
  correctClicks = []; // 清除特效粒子
  quizState = 'QUIZ';
}