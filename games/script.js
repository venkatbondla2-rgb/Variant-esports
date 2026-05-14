// ---------------- Sidebar Toggle ----------------
const sidebar = document.getElementById("sidebar");
document.getElementById("menuBtn").addEventListener("click", () => {
  sidebar.classList.add("active");
});
document.getElementById("closeSidebar").addEventListener("click", () => {
  sidebar.classList.remove("active");
});
document.querySelectorAll("#sidebar a").forEach(link =>
  link.addEventListener("click", () => sidebar.classList.remove("active"))
);

// ---------------- Game Logic ----------------
const board = document.getElementById("gameBoard");
const statusDisplay = document.getElementById("status");
const resetButton = document.getElementById("reset-button");

let currentPlayer = "X";
let gameState = Array(9).fill("");
let gameActive = true;
let winningCells = [];

const WINNING_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// Create 9 cells dynamically
function createBoard() {
  board.innerHTML = "";
  gameState.forEach((_, index) => {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    cell.dataset.index = index;
    cell.addEventListener("click", handleCellClick);
    board.appendChild(cell);
  });
}

// Handle cell click
function handleCellClick(e) {
  const index = e.target.dataset.index;

  if (gameState[index] !== "" || !gameActive) return;

  gameState[index] = currentPlayer;
  e.target.textContent = currentPlayer;
  e.target.classList.add("taken");

  if (checkWinner()) {
    statusDisplay.textContent = `Player ${currentPlayer} Wins! 🎉`;
    statusDisplay.classList.add("winner");
    animateWinningCells();
    gameActive = false;
    return;
  }

  if (!gameState.includes("")) {
    statusDisplay.textContent = "It's a Draw! 🤝";
    statusDisplay.classList.add("draw");
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusDisplay.textContent = `Player ${currentPlayer}'s Turn`;
}

// Check winner
function checkWinner() {
  return WINNING_COMBINATIONS.some(combination => {
    const [a, b, c] = combination;
    if (
      gameState[a] &&
      gameState[a] === gameState[b] &&
      gameState[a] === gameState[c]
    ) {
      winningCells = combination;
      return true;
    }
    return false;
  });
}

// Animate winning cells
function animateWinningCells() {
  winningCells.forEach((index, i) => {
    const cell = board.children[index];
    setTimeout(() => {
      cell.style.backgroundColor = "#27ae60";
      cell.classList.add("win-animate");
    }, i * 200);
  });
}

// Reset Game
function resetGame() {
  currentPlayer = "X";
  gameState = Array(9).fill("");
  gameActive = true;
  winningCells = [];
  statusDisplay.textContent = `Player ${currentPlayer}'s Turn`;
  statusDisplay.classList.remove("winner", "draw");
  createBoard();
}

resetButton.addEventListener("click", resetGame);

// Initialize Game on Load
createBoard();
