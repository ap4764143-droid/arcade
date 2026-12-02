# ANSH TIC TAC TOE — Ultimate Edition

**Created by:** Ansh Pandey  
**Project type:** Interactive front-end web game

## About

ANSH TIC TAC TOE is a browser-based version of the classic X and O game, redesigned with a bright playful arcade interface, warm paper background, bold rounded blocks and orange-purple-teal accents. It supports local two-player matches and a computer opponent.

## Features

- Two-player local mode
- Play against the computer
- Three difficulty levels: Easy, Medium and Hard
- Computer opponent uses the minimax algorithm for strategic play
- Animated X and O marks
- Animated winning line
- Win and draw detection
- Scoreboard for both players and draws
- Undo move (undoes both turns in computer mode when possible)
- Reset current round
- Reset all match scores
- Optional sound effects with mute button
- Keyboard controls using number keys 1–9
- Distinct playful visual identity with chunky buttons and rounded game tiles
- Responsive layout for desktop, tablet and mobile
- Reduced-motion accessibility support

## Technologies

- **HTML5:** page structure, buttons and game board
- **CSS3:** dark theme, responsive layout and animations
- **JavaScript:** game state, rules, score tracking, minimax AI and sound effects

## Folder structure

```text
ANSH_TIC_TAC_TOE/
├── index.html   # Game page and interface
├── style.css    # Visual design and responsive layout
├── script.js    # Game rules, AI and interactions
└── README.md    # Project documentation
```

## Run locally

1. Download or clone this repository.
2. Open the project folder.
3. Double-click `index.html`, or open it in Chrome, Edge or Firefox.
4. Choose **2 Players** or **Vs Computer** and start playing.

No installation, build tools, database or backend server is required.

## Publish with GitHub Pages

1. Create a public GitHub repository, for example `ansh-tic-tac-toe`.
2. Upload `index.html`, `style.css`, `script.js` and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`.
6. Save and wait for GitHub Pages to publish the website.

The site URL will look like:

```text
https://YOUR-GITHUB-USERNAME.github.io/ansh-tic-tac-toe/
```

Replace `YOUR-GITHUB-USERNAME` with your GitHub username.

## How the game works

### Board representation
The game board is a JavaScript array containing nine positions. An empty string means that a square is empty. The strings `X` and `O` represent player moves.

### Win detection
The `WINNING_COMBINATIONS` constant stores the eight possible winning lines: three rows, three columns and two diagonals. The `findWinner()` function checks whether all three positions in any one combination contain the same non-empty symbol.

### Computer opponent
The Hard difficulty uses the minimax algorithm. It examines possible future moves and selects a move that maximizes the computer's outcome while assuming the human player also chooses strong moves. Medium difficulty sometimes makes a random move. Easy difficulty chooses a random empty square.

### Reset and undo
`resetRound()` clears the current board but keeps the scoreboard. `resetAllScores()` clears both the board and all match scores. `undoMove()` removes the previous move; in computer mode it attempts to undo the computer's move and the player's move together.

## Notes

- This is a front-end-only game. No player accounts or online multiplayer server are included.
- Scores are held in the current page session and reset when the page is refreshed.
- The computer opponent is local JavaScript, not an online service.

## Author

**Ansh Pandey**
