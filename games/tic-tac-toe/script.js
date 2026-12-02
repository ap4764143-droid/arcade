/*
 * ANSH TIC TAC TOE — GAME LOGIC
 * Created by Ansh Pandey
 *
 * Main responsibilities:
 * 1. Store the board and current player's turn.
 * 2. Detect wins and draws.
 * 3. Support local two-player and computer modes.
 * 4. Track scores, undo moves and reset rounds.
 * 5. Play optional sound effects using the browser audio API.
 */

"use strict";

// -------------------------
// Game state and constants
// -------------------------

const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

const state = {
    board: Array(9).fill(""),
    currentPlayer: "X",
    gameMode: "local",
    difficulty: "medium",
    gameOver: false,
    moveHistory: [],
    scores: { X: 0, O: 0, draws: 0 },
    soundEnabled: true,
    winningCombination: null
};

// Cache important HTML elements once, rather than searching for them repeatedly.
const elements = {
    cells: [...document.querySelectorAll(".cell")],
    statusTitle: document.getElementById("statusTitle"),
    statusSubtitle: document.getElementById("statusSubtitle"),
    turnSymbol: document.getElementById("turnSymbol"),
    winLine: document.getElementById("winLine"),
    xScore: document.getElementById("xScore"),
    oScore: document.getElementById("oScore"),
    drawScore: document.getElementById("drawScore"),
    difficultyWrap: document.getElementById("difficultyWrap"),
    difficulty: document.getElementById("difficulty"),
    oPlayerName: document.getElementById("oPlayerName"),
    oName: document.getElementById("oName"),
    resultOverlay: document.getElementById("resultOverlay"),
    resultTitle: document.getElementById("resultTitle"),
    resultMessage: document.getElementById("resultMessage"),
    resultIcon: document.getElementById("resultIcon"),
    soundToggle: document.getElementById("soundToggle")
};

// -------------------------
// Sound effects
// -------------------------

// Small sounds are generated in the browser; no audio files are required.
let audioContext = null;

function playSound(frequency = 440, duration = 0.08, waveType = "sine") {
    if (!state.soundEnabled) return;

    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        audioContext = audioContext || new AudioContextClass();
        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const volume = audioContext.createGain();

        oscillator.type = waveType;
        oscillator.frequency.value = frequency;
        volume.gain.setValueAtTime(0.08, audioContext.currentTime);
        volume.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

        oscillator.connect(volume);
        volume.connect(audioContext.destination);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
        // Sound is optional. The game continues if audio is unavailable.
    }
}

// -------------------------
// Board and turn handling
// -------------------------

function getAvailableMoves(board = state.board) {
    return board
        .map((cell, index) => cell === "" ? index : null)
        .filter(index => index !== null);
}

function findWinner(board = state.board) {
    for (const combination of WINNING_COMBINATIONS) {
        const [first, second, third] = combination;
        const symbol = board[first];

        if (symbol && symbol === board[second] && symbol === board[third]) {
            return { winner: symbol, combination };
        }
    }

    return null;
}

function getGameResult() {
    const winningMove = findWinner();

    if (winningMove) {
        return { type: "win", ...winningMove };
    }

    if (getAvailableMoves().length === 0) {
        return { type: "draw" };
    }

    return null;
}

function renderBoard() {
    elements.cells.forEach((cell, index) => {
        const symbol = state.board[index];

        cell.textContent = symbol;
        cell.classList.toggle("x-mark", symbol === "X");
        cell.classList.toggle("o-mark", symbol === "O");
        cell.disabled = Boolean(symbol) || state.gameOver;
        cell.setAttribute(
            "aria-label",
            `Square ${index + 1}${symbol ? `, ${symbol}` : ", empty"}`
        );
    });

    elements.turnSymbol.textContent = state.currentPlayer;
    elements.turnSymbol.classList.toggle("o-turn", state.currentPlayer === "O");

    if (state.gameOver) return;

    const isComputerTurn = state.gameMode === "computer" && state.currentPlayer === "O";
    elements.statusTitle.textContent = isComputerTurn ? "Computer is thinking..." : `Player ${state.currentPlayer}'s turn`;
    elements.statusSubtitle.textContent = isComputerTurn
        ? "Wait for the computer to make its move"
        : "Choose an empty square to play";
}

function updateScoreboard() {
    elements.xScore.textContent = state.scores.X;
    elements.oScore.textContent = state.scores.O;
    elements.drawScore.textContent = state.scores.draws;
}

function hideWinLine() {
    elements.winLine.classList.remove("show");
    elements.winLine.style.width = "0";
    elements.winLine.style.transform = "none";
}

function drawWinningLine(combination) {
    // Position the line from the centre of the first winning square to the last.
    const firstCell = elements.cells[combination[0]];
    const lastCell = elements.cells[combination[2]];
    const board = document.getElementById("board");
    const boardRect = board.getBoundingClientRect();
    const firstRect = firstCell.getBoundingClientRect();
    const lastRect = lastCell.getBoundingClientRect();

    const startX = firstRect.left + firstRect.width / 2 - boardRect.left;
    const startY = firstRect.top + firstRect.height / 2 - boardRect.top;
    const endX = lastRect.left + lastRect.width / 2 - boardRect.left;
    const endY = lastRect.top + lastRect.height / 2 - boardRect.top;

    const length = Math.hypot(endX - startX, endY - startY);
    const angle = Math.atan2(endY - startY, endX - startX) * 180 / Math.PI;

    elements.winLine.style.left = `${startX}px`;
    elements.winLine.style.top = `${startY}px`;
    elements.winLine.style.width = `${length}px`;
    elements.winLine.style.transform = `rotate(${angle}deg)`;
    elements.winLine.classList.remove("show");

    // Restart the animation when a new winning line is drawn.
    void elements.winLine.offsetWidth;
    elements.winLine.classList.add("show");

    combination.forEach(index => elements.cells[index].classList.add("winner"));
}

// -------------------------
// Make a move and check result
// -------------------------

function makeMove(index, player = state.currentPlayer) {
    if (state.gameOver || state.board[index] !== "") return false;

    state.moveHistory.push({
        index,
        player,
        previousPlayer: state.currentPlayer
    });

    state.board[index] = player;
    state.currentPlayer = player === "X" ? "O" : "X";

    const cell = elements.cells[index];
    cell.classList.add("pop-in");
    window.setTimeout(() => cell.classList.remove("pop-in"), 260);

    playSound(player === "X" ? 520 : 390, 0.07, "triangle");
    renderBoard();

    const result = getGameResult();
    if (result) {
        finishRound(result);
    }

    return true;
}

function finishRound(result) {
    state.gameOver = true;

    if (result.type === "win") {
        state.scores[result.winner] += 1;
        state.winningCombination = result.combination;
        updateScoreboard();
        renderBoard();
        drawWinningLine(result.combination);

        const winnerName = result.winner === "O" && state.gameMode === "computer"
            ? "Computer"
            : `Player ${result.winner}`;

        elements.resultTitle.textContent = `${winnerName} wins!`;
        elements.resultMessage.textContent = "Three in a row. Brilliant play!";
        elements.resultIcon.textContent = "✦";
        playSound(740, 0.22, "sine");
        window.setTimeout(() => playSound(980, 0.28, "sine"), 120);
    } else {
        state.scores.draws += 1;
        updateScoreboard();
        renderBoard();

        elements.resultTitle.textContent = "It's a draw!";
        elements.resultMessage.textContent = "A close match. Give it another try!";
        elements.resultIcon.textContent = "◎";
        playSound(280, 0.18, "triangle");
    }

    window.setTimeout(() => {
        elements.resultOverlay.classList.remove("hidden");
        document.getElementById("playAgain").focus();
    }, 350);
}

// -------------------------
// Computer opponent (minimax)
// -------------------------

function minimax(board, depth, isMaximizing) {
    const result = findWinner(board);

    if (result?.winner === "O") return 10 - depth;
    if (result?.winner === "X") return depth - 10;

    const availableMoves = getAvailableMoves(board);
    if (availableMoves.length === 0) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;

        for (const index of availableMoves) {
            board[index] = "O";
            bestScore = Math.max(bestScore, minimax(board, depth + 1, false));
            board[index] = "";
        }

        return bestScore;
    }

    let bestScore = Infinity;

    for (const index of availableMoves) {
        board[index] = "X";
        bestScore = Math.min(bestScore, minimax(board, depth + 1, true));
        board[index] = "";
    }

    return bestScore;
}

function findBestComputerMove() {
    const availableMoves = getAvailableMoves();
    if (availableMoves.length === 0) return null;

    if (state.difficulty === "easy") {
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    // Medium mode sometimes chooses a random move to make the game less predictable.
    if (state.difficulty === "medium" && Math.random() < 0.35) {
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    let bestScore = -Infinity;
    let bestMove = availableMoves[0];

    for (const index of availableMoves) {
        state.board[index] = "O";
        const score = minimax(state.board, 0, false);
        state.board[index] = "";

        if (score > bestScore) {
            bestScore = score;
            bestMove = index;
        }
    }

    return bestMove;
}

function makeComputerMove() {
    if (state.gameOver || state.gameMode !== "computer" || state.currentPlayer !== "O") return;

    const computerMove = findBestComputerMove();
    if (computerMove !== null) {
        makeMove(computerMove, "O");
    }
}

// -------------------------
// Reset, undo and new match
// -------------------------

function resetRound() {
    state.board = Array(9).fill("");
    state.currentPlayer = "X";
    state.gameOver = false;
    state.moveHistory = [];
    state.winningCombination = null;

    elements.resultOverlay.classList.add("hidden");
    elements.cells.forEach(cell => cell.classList.remove("winner", "pop-in"));
    hideWinLine();
    renderBoard();
}

function undoMove() {
    if (state.moveHistory.length === 0) return;

    if (state.gameOver) {
        elements.resultOverlay.classList.add("hidden");
        state.gameOver = false;

        // Remove the point awarded for the result being undone.
        const previousResult = findWinner(state.board);
        if (previousResult) {
            state.scores[previousResult.winner] = Math.max(0, state.scores[previousResult.winner] - 1);
        } else if (getAvailableMoves(state.board).length === 0) {
            state.scores.draws = Math.max(0, state.scores.draws - 1);
        }
        updateScoreboard();
    }

    // In computer mode, undo both the computer's move and the player's move.
    const movesToUndo = state.gameMode === "computer" && state.moveHistory.length >= 2 ? 2 : 1;

    for (let count = 0; count < movesToUndo; count += 1) {
        const lastMove = state.moveHistory.pop();
        if (!lastMove) break;
        state.board[lastMove.index] = "";
        state.currentPlayer = lastMove.previousPlayer;
    }

    state.winningCombination = null;
    elements.cells.forEach(cell => cell.classList.remove("winner"));
    hideWinLine();
    renderBoard();
    playSound(300, 0.06, "sine");
}

function resetAllScores() {
    state.scores = { X: 0, O: 0, draws: 0 };
    updateScoreboard();
    resetRound();
}

function changeGameMode(mode) {
    state.gameMode = mode;

    document.querySelectorAll(".mode-button").forEach(button => {
        button.classList.toggle("active", button.dataset.mode === mode);
    });

    elements.difficultyWrap.classList.toggle("hidden", mode !== "computer");
    elements.oPlayerName.textContent = mode === "computer" ? "Computer" : "Player O";
    elements.oName.textContent = mode === "computer" ? "Your opponent" : "Second player";

    resetAllScores();
}

// -------------------------
// Event listeners
// -------------------------

elements.cells.forEach(cell => {
    cell.addEventListener("click", () => {
        const index = Number(cell.dataset.index);

        if (state.gameMode === "computer" && state.currentPlayer === "O") return;

        const moveWasMade = makeMove(index);
        if (moveWasMade && !state.gameOver && state.gameMode === "computer" && state.currentPlayer === "O") {
            elements.statusTitle.textContent = "Computer is thinking...";
            window.setTimeout(makeComputerMove, 420);
        }
    });
});

document.querySelectorAll(".mode-button").forEach(button => {
    button.addEventListener("click", () => changeGameMode(button.dataset.mode));
});

document.getElementById("difficulty").addEventListener("change", event => {
    state.difficulty = event.target.value;
});

document.getElementById("resetButton").addEventListener("click", resetRound);
document.getElementById("undoButton").addEventListener("click", undoMove);
document.getElementById("resetScores").addEventListener("click", resetAllScores);
document.getElementById("playAgain").addEventListener("click", resetRound);

elements.soundToggle.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    elements.soundToggle.classList.toggle("muted", !state.soundEnabled);
    elements.soundToggle.textContent = state.soundEnabled ? "♫" : "♪";
    elements.soundToggle.setAttribute(
        "aria-label",
        state.soundEnabled ? "Mute sound" : "Enable sound"
    );

    if (state.soundEnabled) playSound(620, 0.08);
});

// Keyboard support: number keys 1–9 select the matching square.
document.addEventListener("keydown", event => {
    if (elements.resultOverlay && !elements.resultOverlay.classList.contains("hidden")) {
        if (event.key === "Escape" || event.key === "Enter") resetRound();
        return;
    }

    if (/^[1-9]$/.test(event.key)) {
        const index = Number(event.key) - 1;

        if (state.gameMode === "computer" && state.currentPlayer === "O") return;

        const moveWasMade = makeMove(index);
        if (moveWasMade && !state.gameOver && state.gameMode === "computer" && state.currentPlayer === "O") {
            window.setTimeout(makeComputerMove, 420);
        }
    }
});

// Redraw the winning line after a device rotation or browser resize.
window.addEventListener("resize", () => {
    if (state.winningCombination) {
        drawWinningLine(state.winningCombination);
    }
});

// Start with a clean board and initial scoreboard.
renderBoard();
updateScoreboard();
