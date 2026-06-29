import { useState } from 'react';
import './App.css';

function calculateWinner(squares, size) {
  const lines = [];

  // Rows
  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) row.push(r * size + c);
    lines.push(row);
  }
  // Columns
  for (let c = 0; c < size; c++) {
    const col = [];
    for (let r = 0; r < size; r++) col.push(r * size + c);
    lines.push(col);
  }
  // Diagonal top-left → bottom-right
  lines.push(Array.from({ length: size }, (_, i) => i * size + i));
  // Diagonal top-right → bottom-left
  lines.push(Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)));

  for (const line of lines) {
    const first = squares[line[0]];
    if (first && line.every(idx => squares[idx] === first)) return first;
  }
  return null;
}

function Square({ value, onClick }) {
  return (
    <button
      className="square"
      onClick={onClick}
      data-value={value ?? undefined}
      data-filled={value ? true : undefined}
    >
      {value}
    </button>
  );
}

function Board({ size }) {
  const total = size * size;
  const [squares, setSquares] = useState(Array(total).fill(null));
  const [xIsNext, setXIsNext] = useState(true);

  // Reset board when size changes
  const [prevSize, setPrevSize] = useState(size);
  if (size !== prevSize) {
    setSquares(Array(size * size).fill(null));
    setXIsNext(true);
    setPrevSize(size);
  }

  function handleClick(index) {
    if (calculateWinner(squares, size) || squares[index]) return;
    const next = squares.slice();
    next[index] = xIsNext ? 'X' : 'O';
    setSquares(next);
    setXIsNext(!xIsNext);
  }

  function handleReset() {
    setSquares(Array(total).fill(null));
    setXIsNext(true);
  }

  const winner = calculateWinner(squares, size);
  const isDraw = !winner && squares.every(Boolean);

  let status;
  if (winner)       status = `Player ${winner} wins! 🎉`;
  else if (isDraw)  status = "It's a draw!";
  else              status = `Next player: ${xIsNext ? 'X' : 'O'}`;

  return (
    <>
      <p className="status">{status}</p>
      <div
        className="board"
        style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
      >
        {squares.map((value, index) => (
          <Square key={index} value={value} onClick={() => handleClick(index)} />
        ))}
      </div>
      <button className="reset-btn" onClick={handleReset}>Reset</button>
    </>
  );
}

export default function App() {
  const [size, setSize] = useState(3);

  return (
    <div className="game">
      <h1>Tic-Tac-Toe</h1>

      <div className="size-controls">
        <label>Board size</label>
        <div className="size-row">
          <button
            className="size-btn"
            onClick={() => setSize(s => Math.max(3, s - 1))}
            disabled={size <= 3}
          >−</button>
          <span className="size-display">{size} × {size}</span>
          <button
            className="size-btn"
            onClick={() => setSize(s => Math.min(10, s + 1))}
            disabled={size >= 10}
          >+</button>
        </div>
      </div>

      <Board size={size} />
    </div>
  );
}
