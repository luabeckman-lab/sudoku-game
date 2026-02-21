"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  generatePuzzle,
  checkValue,
  isBoardComplete,
  type Board,
  type Difficulty,
} from "@/lib/sudoku";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function SudokuGame() {
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [puzzle, setPuzzle] = useState<Board | null>(null);
  const [solution, setSolution] = useState<Board | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [errors, setErrors] = useState<boolean[][]>(
    Array.from({ length: 9 }, () => Array(9).fill(false))
  );
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(
    null
  );
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startNewGame = useCallback(
    (diff: Difficulty) => {
      const { puzzle: p, solution: s } = generatePuzzle(diff);
      setPuzzle(p);
      setSolution(s);
      setBoard(p.map((row) => [...row]));
      setErrors(Array.from({ length: 9 }, () => Array(9).fill(false)));
      setSelectedCell(null);
      setTimer(0);
      setIsRunning(true);
      setMessage(null);
    },
    []
  );

  useEffect(() => {
    startNewGame(difficulty);
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  function handleCellChange(row: number, col: number, value: string) {
    if (!board || !puzzle || !solution) return;
    if (puzzle[row][col] !== null) return;

    const newBoard = board.map((r) => [...r]);
    const newErrors = errors.map((r) => [...r]);

    if (value === "" || value === "0") {
      newBoard[row][col] = null;
      newErrors[row][col] = false;
    } else {
      const num = parseInt(value.slice(-1));
      if (isNaN(num) || num < 1 || num > 9) return;
      newBoard[row][col] = num;
      newErrors[row][col] = !checkValue(solution, row, col, num);
    }

    setBoard(newBoard);
    setErrors(newErrors);
    setMessage(null);
  }

  function handleCheck() {
    if (!board || !solution) return;

    const newErrors = Array.from({ length: 9 }, () => Array(9).fill(false));
    let hasErrors = false;
    let hasEmpty = false;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === null) {
          hasEmpty = true;
        } else if (board[r][c] !== solution[r][c]) {
          newErrors[r][c] = true;
          hasErrors = true;
        }
      }
    }

    setErrors(newErrors);

    if (isBoardComplete(board, solution)) {
      setIsRunning(false);
      setMessage({ text: `Solved in ${formatTime(timer)}!`, type: "success" });
    } else if (hasErrors) {
      setMessage({ text: "Some cells are incorrect.", type: "error" });
    } else if (hasEmpty) {
      setMessage({ text: "Board is not yet complete.", type: "error" });
    }
  }

  function handleKeyDown(e: React.KeyboardEvent, row: number, col: number) {
    if (!selectedCell) return;
    const [r, c] = [row, col];
    let newR = r,
      newC = c;

    switch (e.key) {
      case "ArrowUp":
        newR = r > 0 ? r - 1 : r;
        break;
      case "ArrowDown":
        newR = r < 8 ? r + 1 : r;
        break;
      case "ArrowLeft":
        newC = c > 0 ? c - 1 : c;
        break;
      case "ArrowRight":
        newC = c < 8 ? c + 1 : c;
        break;
      default:
        return;
    }
    e.preventDefault();
    setSelectedCell([newR, newC]);
    const input = document.querySelector(
      `[data-cell="${newR}-${newC}"]`
    ) as HTMLInputElement;
    input?.focus();
  }

  if (!board || !puzzle || !solution) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4 sm:p-6 max-w-lg mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold">Sudoku</h1>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 w-full">
        <div className="flex gap-1">
          {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => {
                setDifficulty(d);
                startNewGame(d);
              }}
              className={`px-3 py-1.5 text-sm rounded capitalize transition-colors cursor-pointer ${
                difficulty === d
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="font-mono text-lg tabular-nums bg-gray-100 px-3 py-1 rounded">
          {formatTime(timer)}
        </div>
      </div>

      {/* Board */}
      <div
        className="grid grid-cols-9 border-2 border-gray-800 w-full max-w-[450px] aspect-square"
        role="grid"
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isGiven = puzzle[r][c] !== null;
            const isError = errors[r][c];
            const isSelected =
              selectedCell?.[0] === r && selectedCell?.[1] === c;

            const borderClasses = [
              c % 3 === 0 && c !== 0 ? "border-l-2 border-l-gray-800" : "border-l border-l-gray-300",
              r % 3 === 0 && r !== 0 ? "border-t-2 border-t-gray-800" : "border-t border-t-gray-300",
            ].join(" ");

            return (
              <input
                key={`${r}-${c}`}
                data-cell={`${r}-${c}`}
                type="text"
                inputMode="numeric"
                value={cell ?? ""}
                readOnly={isGiven}
                maxLength={1}
                onChange={(e) => handleCellChange(r, c, e.target.value)}
                onFocus={() => setSelectedCell([r, c])}
                onKeyDown={(e) => handleKeyDown(e, r, c)}
                className={[
                  "w-full h-full text-center text-base sm:text-lg font-medium outline-none transition-colors p-0",
                  borderClasses,
                  isGiven
                    ? "bg-gray-100 text-gray-800 font-bold"
                    : "bg-white",
                  isError && !isGiven ? "text-red-600 bg-red-50" : "",
                  !isGiven && !isError ? "text-blue-700" : "",
                  isSelected ? "ring-2 ring-blue-400 ring-inset z-10" : "",
                  isGiven ? "cursor-default" : "cursor-text",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-label={`Row ${r + 1}, Column ${c + 1}`}
              />
            );
          })
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleCheck}
          className="px-5 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors cursor-pointer font-medium"
        >
          Check
        </button>
        <button
          onClick={() => startNewGame(difficulty)}
          className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors cursor-pointer font-medium"
        >
          New Game
        </button>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`px-4 py-2 rounded text-sm font-medium ${
            message.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}
    </div>
  );
}
