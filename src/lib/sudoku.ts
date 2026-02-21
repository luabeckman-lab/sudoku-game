export type Board = (number | null)[][];
export type Difficulty = "easy" | "medium" | "hard";

const GRID_SIZE = 9;
const BOX_SIZE = 3;

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function isValidPlacement(
  board: Board,
  row: number,
  col: number,
  num: number
): boolean {
  for (let i = 0; i < GRID_SIZE; i++) {
    if (board[row][i] === num) return false;
    if (board[i][col] === num) return false;
  }
  const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
  const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
  for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
    for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
      if (board[r][c] === num) return false;
    }
  }
  return true;
}

function solveSudoku(board: Board): boolean {
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (board[row][col] === null) {
        const nums = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const num of nums) {
          if (isValidPlacement(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) return true;
            board[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function createEmptyBoard(): Board {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
}

function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

const CLUES_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 45,
  medium: 35,
  hard: 25,
};

export function generatePuzzle(difficulty: Difficulty): {
  puzzle: Board;
  solution: Board;
} {
  const board = createEmptyBoard();
  solveSudoku(board);
  const solution = cloneBoard(board);

  const puzzle = cloneBoard(board);
  const totalCells = GRID_SIZE * GRID_SIZE;
  const cluesToKeep = CLUES_BY_DIFFICULTY[difficulty];
  const cellsToRemove = totalCells - cluesToKeep;

  const positions: [number, number][] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      positions.push([r, c]);
    }
  }
  const shuffled = shuffleArray(positions);

  let removed = 0;
  for (const [r, c] of shuffled) {
    if (removed >= cellsToRemove) break;
    puzzle[r][c] = null;
    removed++;
  }

  return { puzzle, solution };
}

export function checkValue(
  solution: Board,
  row: number,
  col: number,
  value: number
): boolean {
  return solution[row][col] === value;
}

export function isBoardComplete(board: Board, solution: Board): boolean {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (board[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}
