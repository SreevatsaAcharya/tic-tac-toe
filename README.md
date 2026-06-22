# Tic-Tac-Toe in React — Step-by-Step Tutorial

This guide walks you through building a fully functional Tic-Tac-Toe game in React from scratch, using this project as your base. By the end you will have: a playable game board, turn tracking, win/draw detection, and a reset button.

---

## Prerequisites

- **Node.js** v18 or later — check with `node -v`
- **npm** v9 or later — check with `npm -v`
- A code editor (VS Code recommended)

---

## Step 1 — Understand the project structure

After cloning and installing, your `src/` folder looks like this:

```
src/
  App.jsx       ← root component (you will edit this)
  App.css       ← styles for App (you will replace this)
  main.jsx      ← entry point (do not touch)
  index.css     ← global styles (optional tweaks)
```

Run the dev server to see the default Vite starter page:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. You should see the Vite + React welcome screen. Keep this tab open — it hot-reloads on every save.

---

## Step 2 — Plan the components

A Tic-Tac-Toe game needs three things:

| Concept | What it does |
|---|---|
| **Board** | 3×3 grid of squares |
| **Square** | A single clickable cell |
| **Game logic** | Tracks turns, checks for winner, handles reset |

We will put everything in `App.jsx` for simplicity. You can split into files later.

---

## Step 3 — Build the `Square` component

A Square is just a `<button>` that shows `X`, `O`, or nothing, and calls a function when clicked.

Open `src/App.jsx` and **replace the entire file** with this:

```jsx
// src/App.jsx
function Square({ value, onClick }) {
  return (
    <button className="square" onClick={onClick}>
      {value}
    </button>
  );
}
```

**What each prop does:**
- `value` — the string `"X"`, `"O"`, or `null` (empty)
- `onClick` — a function the parent will pass in; called when the user clicks

---

## Step 4 — Build the `Board` component

The Board renders a 3×3 grid. It holds the **state** of the game — which squares are filled and whose turn it is.

Add this below the `Square` function in `App.jsx`:

```jsx
import { useState } from 'react';

function Board() {
  // 9-element array, one slot per square. null = empty.
  const [squares, setSquares] = useState(Array(9).fill(null));
  // true = X's turn, false = O's turn
  const [xIsNext, setXIsNext] = useState(true);

  function handleClick(index) {
    // Ignore click if square is already filled
    if (squares[index]) return;

    // Copy the array so we never mutate state directly
    const nextSquares = squares.slice();
    nextSquares[index] = xIsNext ? 'X' : 'O';

    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }

  return (
    <div className="board">
      {squares.map((value, index) => (
        <Square
          key={index}
          value={value}
          onClick={() => handleClick(index)}
        />
      ))}
    </div>
  );
}

export default Board;
```

**Why `squares.slice()`?** React needs a *new* array reference to detect the state change. Mutating the existing array directly would silently break re-rendering.

---

## Step 5 — Add win detection

Add this **pure function** (no hooks, no JSX) anywhere above the `Board` function:

```jsx
function calculateWinner(squares) {
  // All possible winning combinations (rows, columns, diagonals)
  const lines = [
    [0, 1, 2], // top row
    [3, 4, 5], // middle row
    [6, 7, 8], // bottom row
    [0, 3, 6], // left column
    [1, 4, 7], // middle column
    [2, 5, 8], // right column
    [0, 4, 8], // diagonal top-left → bottom-right
    [2, 4, 6], // diagonal top-right → bottom-left
  ];

  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a]; // returns 'X' or 'O'
    }
  }
  return null; // no winner yet
}
```

Now **update `handleClick` inside `Board`** to stop accepting clicks after someone wins:

```jsx
function handleClick(index) {
  // Stop if there's already a winner or the square is filled
  if (calculateWinner(squares) || squares[index]) return;

  const nextSquares = squares.slice();
  nextSquares[index] = xIsNext ? 'X' : 'O';
  setSquares(nextSquares);
  setXIsNext(!xIsNext);
}
```

---

## Step 6 — Show game status and add a reset button

Update the `Board` return value to show who's winning and add a Reset button:

```jsx
return (
  <div className="game">
    <h1>Tic-Tac-Toe</h1>

    <p className="status">{status}</p>

    <div className="board">
      {squares.map((value, index) => (
        <Square
          key={index}
          value={value}
          onClick={() => handleClick(index)}
        />
      ))}
    </div>

    <button className="reset-btn" onClick={handleReset}>
      Reset
    </button>
  </div>
);
```

You need two more things inside `Board` — compute `status` and define `handleReset`. Add them just before the `return`:

```jsx
const winner = calculateWinner(squares);
const isDraw = !winner && squares.every(Boolean);

let status;
if (winner) {
  status = `Player ${winner} wins! 🎉`;
} else if (isDraw) {
  status = "It's a draw!";
} else {
  status = `Next player: ${xIsNext ? 'X' : 'O'}`;
}

function handleReset() {
  setSquares(Array(9).fill(null));
  setXIsNext(true);
}
```

---

## Step 7 — Style the board

Open `src/App.css` and **replace its contents** with:

```css
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: sans-serif;
  background: #f0f2f5;
  display: flex;
  justify-content: center;
  padding-top: 60px;
}

.game {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

h1 {
  font-size: 2rem;
  color: #333;
}

.status {
  font-size: 1.2rem;
  font-weight: bold;
  color: #555;
  min-height: 1.5rem;
}

.board {
  display: grid;
  grid-template-columns: repeat(3, 100px);
  grid-template-rows: repeat(3, 100px);
  gap: 8px;
}

.square {
  width: 100px;
  height: 100px;
  font-size: 2.5rem;
  font-weight: bold;
  cursor: pointer;
  background: #fff;
  border: 2px solid #ccc;
  border-radius: 8px;
  transition: background 0.15s;
}

.square:hover {
  background: #e8f0fe;
}

.reset-btn {
  padding: 10px 28px;
  font-size: 1rem;
  cursor: pointer;
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 8px;
  transition: background 0.15s;
}

.reset-btn:hover {
  background: #4338ca;
}
```

Add this import at the top of `App.jsx` so the styles are loaded:

```jsx
import './App.css';
```

---

## Step 8 — The complete `App.jsx`

For reference, here is the entire finished file:

```jsx
import { useState } from 'react';
import './App.css';

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

function Square({ value, onClick }) {
  return (
    <button className="square" onClick={onClick}>
      {value}
    </button>
  );
}

function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);

  function handleClick(index) {
    if (calculateWinner(squares) || squares[index]) return;
    const nextSquares = squares.slice();
    nextSquares[index] = xIsNext ? 'X' : 'O';
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }

  function handleReset() {
    setSquares(Array(9).fill(null));
    setXIsNext(true);
  }

  const winner = calculateWinner(squares);
  const isDraw = !winner && squares.every(Boolean);

  let status;
  if (winner) {
    status = `Player ${winner} wins! 🎉`;
  } else if (isDraw) {
    status = "It's a draw!";
  } else {
    status = `Next player: ${xIsNext ? 'X' : 'O'}`;
  }

  return (
    <div className="game">
      <h1>Tic-Tac-Toe</h1>
      <p className="status">{status}</p>
      <div className="board">
        {squares.map((value, index) => (
          <Square key={index} value={value} onClick={() => handleClick(index)} />
        ))}
      </div>
      <button className="reset-btn" onClick={handleReset}>Reset</button>
    </div>
  );
}

export default Board;
```

---

## Step 9 — Verify it works

1. Save all files.
2. Check `http://localhost:5173` — you should see a styled 3×3 board.
3. Click squares to place X and O alternately.
4. Fill a row/column/diagonal — a winner message should appear.
5. Fill the board with no winner — a draw message should appear.
6. Click **Reset** to clear the board.

---

## Step 10 — Commit and push your changes

```bash
git add src/App.jsx src/App.css
git commit -m "Build Tic-Tac-Toe game"
git push
```

Your finished game is now live at:
**https://github.com/SreevatsaAcharya/tic-tac-toe**

---

## Concepts you used

| Concept | Where |
|---|---|
| `useState` | Board tracks `squares` and `xIsNext` |
| Props | `Square` receives `value` and `onClick` |
| Immutable state updates | `squares.slice()` before modifying |
| Derived state | `winner`, `isDraw`, `status` computed on every render |
| Event handlers | `handleClick`, `handleReset` |
| CSS Grid | 3-column board layout |

---

## Ideas for next steps

- Highlight the three winning squares
- Add a move history list (undo/redo)
- Show X and O in different colors
- Deploy to GitHub Pages with `npm run build`
