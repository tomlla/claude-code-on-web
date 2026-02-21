import {
	BASE_DROP_INTERVAL,
	BOARD_HEIGHT,
	BOARD_WIDTH,
	DROP_INTERVAL_DECREASE,
	LINES_PER_LEVEL,
	MIN_DROP_INTERVAL,
	POINTS_PER_LINE,
	TETROMINO_COLORS,
	TETROMINO_SHAPES,
} from "./constants";
import type {
	Board,
	CellValue,
	GameState,
	Tetromino,
	TetrominoType,
} from "./types";

const TETROMINO_TYPES: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];

export function createEmptyBoard(): Board {
	return Array.from({ length: BOARD_HEIGHT }, () =>
		Array<CellValue>(BOARD_WIDTH).fill(0),
	);
}

export function randomTetrominoType(): TetrominoType {
	return TETROMINO_TYPES[Math.floor(Math.random() * TETROMINO_TYPES.length)];
}

export function createTetromino(type: TetrominoType): Tetromino {
	const shape = TETROMINO_SHAPES[type].map((row) => [...row]);
	return {
		type,
		shape,
		position: {
			row: 0,
			col: Math.floor((BOARD_WIDTH - shape[0].length) / 2),
		},
	};
}

export function rotatePiece(piece: Tetromino): Tetromino {
	const size = piece.shape.length;
	const rotated = Array.from({ length: size }, () =>
		Array<number>(size).fill(0),
	);
	for (let r = 0; r < size; r++) {
		for (let c = 0; c < size; c++) {
			rotated[c][size - 1 - r] = piece.shape[r][c];
		}
	}
	return { ...piece, shape: rotated };
}

export function isValidPosition(board: Board, piece: Tetromino): boolean {
	for (let r = 0; r < piece.shape.length; r++) {
		for (let c = 0; c < piece.shape[r].length; c++) {
			if (piece.shape[r][c] === 0) continue;
			const boardRow = piece.position.row + r;
			const boardCol = piece.position.col + c;
			if (boardRow < 0 || boardRow >= BOARD_HEIGHT) return false;
			if (boardCol < 0 || boardCol >= BOARD_WIDTH) return false;
			if (board[boardRow][boardCol] !== 0) return false;
		}
	}
	return true;
}

export function placePiece(board: Board, piece: Tetromino): Board {
	const newBoard = board.map((row) => [...row]);
	const color = TETROMINO_COLORS[piece.type];
	for (let r = 0; r < piece.shape.length; r++) {
		for (let c = 0; c < piece.shape[r].length; c++) {
			if (piece.shape[r][c] === 0) continue;
			const boardRow = piece.position.row + r;
			const boardCol = piece.position.col + c;
			if (boardRow >= 0 && boardRow < BOARD_HEIGHT) {
				newBoard[boardRow][boardCol] = color;
			}
		}
	}
	return newBoard;
}

export function clearLines(board: Board): {
	board: Board;
	linesCleared: number;
} {
	const newBoard = board.filter((row) => row.some((cell) => cell === 0));
	const linesCleared = BOARD_HEIGHT - newBoard.length;
	const emptyRows: CellValue[][] = Array.from({ length: linesCleared }, () =>
		Array<CellValue>(BOARD_WIDTH).fill(0),
	);
	return {
		board: [...emptyRows, ...newBoard],
		linesCleared,
	};
}

export function getDropInterval(level: number): number {
	return Math.max(
		MIN_DROP_INTERVAL,
		BASE_DROP_INTERVAL - level * DROP_INTERVAL_DECREASE,
	);
}

export function calculateScore(linesCleared: number, level: number): number {
	return (POINTS_PER_LINE[linesCleared] ?? 0) * (level + 1);
}

export function getGhostPosition(board: Board, piece: Tetromino): Tetromino {
	let ghost = { ...piece, position: { ...piece.position } };
	while (
		isValidPosition(board, {
			...ghost,
			position: { ...ghost.position, row: ghost.position.row + 1 },
		})
	) {
		ghost = {
			...ghost,
			position: { ...ghost.position, row: ghost.position.row + 1 },
		};
	}
	return ghost;
}

export function createInitialState(): GameState {
	return {
		board: createEmptyBoard(),
		currentPiece: createTetromino(randomTetrominoType()),
		nextPiece: createTetromino(randomTetrominoType()),
		score: 0,
		level: 0,
		lines: 0,
		isGameOver: false,
		isPaused: false,
	};
}

export function movePiece(
	state: GameState,
	rowDelta: number,
	colDelta: number,
): GameState {
	if (!state.currentPiece || state.isGameOver || state.isPaused) return state;

	const moved: Tetromino = {
		...state.currentPiece,
		position: {
			row: state.currentPiece.position.row + rowDelta,
			col: state.currentPiece.position.col + colDelta,
		},
	};

	if (isValidPosition(state.board, moved)) {
		return { ...state, currentPiece: moved };
	}

	if (rowDelta > 0) {
		return lockPiece(state);
	}

	return state;
}

export function rotate(state: GameState): GameState {
	if (!state.currentPiece || state.isGameOver || state.isPaused) return state;

	const rotated = rotatePiece(state.currentPiece);

	if (isValidPosition(state.board, rotated)) {
		return { ...state, currentPiece: rotated };
	}

	// Wall kick: try shifting left/right
	for (const offset of [-1, 1, -2, 2]) {
		const kicked = {
			...rotated,
			position: { ...rotated.position, col: rotated.position.col + offset },
		};
		if (isValidPosition(state.board, kicked)) {
			return { ...state, currentPiece: kicked };
		}
	}

	return state;
}

export function hardDrop(state: GameState): GameState {
	if (!state.currentPiece || state.isGameOver || state.isPaused) return state;

	const ghost = getGhostPosition(state.board, state.currentPiece);
	const dropDistance = ghost.position.row - state.currentPiece.position.row;

	return lockPiece({
		...state,
		currentPiece: ghost,
		score: state.score + dropDistance * 2,
	});
}

function lockPiece(state: GameState): GameState {
	if (!state.currentPiece) return state;

	const boardWithPiece = placePiece(state.board, state.currentPiece);
	const { board: clearedBoard, linesCleared } = clearLines(boardWithPiece);

	const newLines = state.lines + linesCleared;
	const newLevel = Math.floor(newLines / LINES_PER_LEVEL);
	const newScore = state.score + calculateScore(linesCleared, state.level);

	const newPiece = state.nextPiece;
	const isGameOver = !isValidPosition(clearedBoard, newPiece);

	return {
		board: clearedBoard,
		currentPiece: isGameOver ? null : newPiece,
		nextPiece: createTetromino(randomTetrominoType()),
		score: newScore,
		level: newLevel,
		lines: newLines,
		isGameOver,
		isPaused: false,
	};
}
