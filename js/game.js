// Tetris Game Logic
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const NEXT_SIZE = 25;

// Tetromino shapes [shape][rotation][y][x]
const SHAPES = {
  I: [[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
      [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
      [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
      [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]]],
  O: [[[1,1],[1,1]], [[1,1],[1,1]], [[1,1],[1,1]], [[1,1],[1,1]]],
  T: [[[0,1,0],[1,1,1],[0,0,0]], [[0,1,0],[0,1,1],[0,1,0]],
      [[0,0,0],[1,1,1],[0,1,0]], [[0,1,0],[1,1,0],[0,1,0]]],
  S: [[[0,1,1],[1,1,0],[0,0,0]], [[0,1,0],[0,1,1],[0,0,1]],
      [[0,0,0],[0,1,1],[1,1,0]], [[1,0,0],[1,1,0],[0,1,0]]],
  Z: [[[1,1,0],[0,1,1],[0,0,0]], [[0,0,1],[0,1,1],[0,1,0]],
      [[0,0,0],[1,1,0],[0,1,1]], [[0,1,0],[1,1,0],[1,0,0]]],
  J: [[[1,0,0],[1,1,1],[0,0,0]], [[0,1,1],[0,1,0],[0,1,0]],
      [[0,0,0],[1,1,1],[0,0,1]], [[0,1,0],[0,1,0],[1,1,0]]],
  L: [[[0,0,1],[1,1,1],[0,0,0]], [[0,1,0],[0,1,0],[0,1,1]],
      [[0,0,0],[1,1,1],[1,0,0]], [[1,1,0],[0,1,0],[0,1,0]]]
};

const COLORS = {
  I: '#00f5ff',
  O: '#ffff00',
  T: '#ff00aa',
  S: '#00ff88',
  Z: '#ff4444',
  J: '#4444ff',
  L: '#ff8800'
};

let canvas, ctx, nextCanvas, nextCtx;
let board = [];
let currentPiece = null;
let nextPiece = null;
let score = 0;
let level = 1;
let lines = 0;
let gameLoop = null;
let gameOver = false;
let dropInterval = 1000;
let lastDrop = 0;

const scoreDisplay = document.getElementById('scoreDisplay');
const levelDisplay = document.getElementById('levelDisplay');
const linesDisplay = document.getElementById('linesDisplay');
const startBtn = document.getElementById('startBtn');
const gameOverModal = document.getElementById('gameOverModal');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const finalScore = document.getElementById('finalScore');
const nameInputGroup = document.getElementById('nameInputGroup');
const playerNameInput = document.getElementById('playerName');
const playAgainBtn = document.getElementById('playAgainBtn');
const viewScoresBtn = document.getElementById('viewScoresBtn');

function init() {
  canvas = document.getElementById('gameCanvas');
  ctx = canvas.getContext('2d');
  nextCanvas = document.getElementById('nextCanvas');
  nextCtx = nextCanvas.getContext('2d');

  createBoard();
  drawBoard();
  drawNextPreview();

  startBtn.addEventListener('click', startGame);
  playAgainBtn.addEventListener('click', () => {
    gameOverModal.classList.add('hidden');
    startGame();
  });

  viewScoresBtn.addEventListener('click', () => {
    saveHighScore(true);
  });

  document.addEventListener('keydown', handleKeyPress);
}

function handleKeyPress(e) {
  if (gameOver) return;
  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      movePiece(-1, 0);
      break;
    case 'ArrowRight':
      e.preventDefault();
      movePiece(1, 0);
      break;
    case 'ArrowDown':
      e.preventDefault();
      movePiece(0, 1);
      break;
    case 'ArrowUp':
      e.preventDefault();
      rotatePiece();
      break;
    case ' ':
      e.preventDefault();
      hardDrop();
      break;
  }
}

function createBoard() {
  board = [];
  for (let r = 0; r < ROWS; r++) {
    board[r] = [];
    for (let c = 0; c < COLS; c++) {
      board[r][c] = null;
    }
  }
}

function getRandomPiece() {
  const types = Object.keys(SHAPES);
  const type = types[Math.floor(Math.random() * types.length)];
  return {
    type,
    shape: SHAPES[type][0],
    rotation: 0,
    x: Math.floor((COLS - SHAPES[type][0][0].length) / 2),
    y: 0
  };
}

function spawnPiece() {
  currentPiece = nextPiece || getRandomPiece();
  nextPiece = getRandomPiece();
  drawNextPreview();

  if (collision(currentPiece)) {
    endGame();
  }
}

function collision(piece, offsetX = 0, offsetY = 0) {
  const shape = piece.shape;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const newX = piece.x + c + offsetX;
        const newY = piece.y + r + offsetY;
        if (newX < 0 || newX >= COLS || newY >= ROWS) return true;
        if (newY >= 0 && board[newY][newX]) return true;
      }
    }
  }
  return false;
}

function mergePiece() {
  const shape = currentPiece.shape;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const boardY = currentPiece.y + r;
        const boardX = currentPiece.x + c;
        if (boardY >= 0) {
          board[boardY][boardX] = COLORS[currentPiece.type];
        }
      }
    }
  }
}

function clearLines() {
  let cleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r].every(cell => cell !== null)) {
      board.splice(r, 1);
      board.unshift(Array(COLS).fill(null));
      cleared++;
      r++;
    }
  }
  if (cleared > 0) {
    const points = [0, 100, 300, 500, 800];
    score += (points[cleared] || cleared * 200) * level;
    lines += cleared;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(100, 1000 - (level - 1) * 100);
  }
}

function movePiece(dx, dy) {
  if (!currentPiece || gameOver) return;
  if (!collision(currentPiece, dx, dy)) {
    currentPiece.x += dx;
    currentPiece.y += dy;
    if (dy > 0) score += 1 * level;
    return true;
  }
  return false;
}

function rotatePiece() {
  if (!currentPiece || gameOver) return;
  const rotations = SHAPES[currentPiece.type];
  const nextRotation = (currentPiece.rotation + 1) % 4;
  const prevShape = currentPiece.shape;
  currentPiece.shape = rotations[nextRotation];
  currentPiece.rotation = nextRotation;

  if (collision(currentPiece)) {
    currentPiece.shape = prevShape;
    currentPiece.rotation = (nextRotation + 3) % 4;
  }
}

function hardDrop() {
  if (!currentPiece || gameOver) return;
  while (movePiece(0, 1)) {}
  mergePiece();
  clearLines();
  spawnPiece();
}

function drawBlock(ctx, x, y, color, size = BLOCK_SIZE) {
  const padding = size * 0.1;
  ctx.fillStyle = color;
  ctx.fillRect(x * size + padding, y * size + padding, size - padding * 2, size - padding * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(x * size + padding, y * size + padding, (size - padding * 2) * 0.3, (size - padding * 2) * 0.3);
}

function drawBoard() {
  ctx.fillStyle = '#12121f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c]) {
        drawBlock(ctx, c, r, board[r][c]);
      }
    }
  }

  if (currentPiece && !gameOver) {
    const shape = currentPiece.shape;
    const color = COLORS[currentPiece.type];
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          drawBlock(ctx, currentPiece.x + c, currentPiece.y + r, color);
        }
      }
    }
  }
}

function drawNextPreview() {
  nextCtx.fillStyle = '#0a0a12';
  nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);

  if (nextPiece) {
    const shape = nextPiece.shape;
    const color = COLORS[nextPiece.type];
    const offsetX = (4 - shape[0].length) / 2;
    const offsetY = (4 - shape.length) / 2;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          drawBlock(nextCtx, offsetX + c, offsetY + r, color, NEXT_SIZE);
        }
      }
    }
  }
}

function updateDisplay() {
  scoreDisplay.textContent = score;
  levelDisplay.textContent = level;
  linesDisplay.textContent = lines;
}

function gameStep(timestamp) {
  if (gameOver) return;

  if (timestamp - lastDrop > dropInterval) {
    if (!movePiece(0, 1)) {
      mergePiece();
      clearLines();
      spawnPiece();
    }
    lastDrop = timestamp;
  }

  drawBoard();
  updateDisplay();
  gameLoop = requestAnimationFrame(gameStep);
}

function startGame() {
  if (gameLoop) cancelAnimationFrame(gameLoop);

  createBoard();
  score = 0;
  level = 1;
  lines = 0;
  dropInterval = 1000;
  gameOver = false;
  nextPiece = null;

  startBtn.textContent = 'Restart';
  spawnPiece();
  lastDrop = performance.now();
  gameLoop = requestAnimationFrame(gameStep);
}

function endGame() {
  gameOver = true;
  cancelAnimationFrame(gameLoop);
  drawBoard();

  const scores = JSON.parse(localStorage.getItem('tetrisHighScores') || '[]');
  const minScore = scores.length < 10 ? 0 : Math.min(...scores.map(s => s.score));
  const isHighScore = score > minScore || scores.length < 10;

  finalScore.textContent = score;
  modalTitle.textContent = 'Game Over';
  modalMessage.innerHTML = `Final Score: <span id="finalScore">${score}</span>`;

  if (isHighScore && score > 0) {
    nameInputGroup.classList.remove('hidden');
    viewScoresBtn.classList.remove('hidden');
    playerNameInput.value = '';
    playerNameInput.onkeydown = (e) => {
      if (e.key === 'Enter') {
        saveHighScore(false);
        gameOverModal.classList.add('hidden');
        nameInputGroup.classList.add('hidden');
        startGame();
      }
    };
    playAgainBtn.textContent = 'Save & Play Again';
    playAgainBtn.onclick = () => {
      saveHighScore(false);
      gameOverModal.classList.add('hidden');
      nameInputGroup.classList.add('hidden');
      startGame();
    };
  } else {
    nameInputGroup.classList.add('hidden');
    viewScoresBtn.classList.add('hidden');
    playAgainBtn.textContent = 'Play Again';
    playAgainBtn.onclick = () => {
      gameOverModal.classList.add('hidden');
      startGame();
    };
  }

  gameOverModal.classList.remove('hidden');
}

function saveHighScore(redirect = true) {
  const name = (playerNameInput.value || 'Player').trim().slice(0, 15);
  const scores = JSON.parse(localStorage.getItem('tetrisHighScores') || '[]');
  scores.push({ name, score });
  scores.sort((a, b) => b.score - a.score);
  localStorage.setItem('tetrisHighScores', JSON.stringify(scores.slice(0, 10)));
  if (redirect) window.location.href = 'highscores.html';
}

init();
