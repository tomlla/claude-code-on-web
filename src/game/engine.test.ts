import { describe, expect, it } from "vitest";
import { BOARD_HEIGHT, BOARD_WIDTH, TETROMINO_COLORS } from "./constants";
import {
	calculateScore,
	clearLines,
	createEmptyBoard,
	createInitialState,
	createTetromino,
	getDropInterval,
	getGhostPosition,
	hardDrop,
	isValidPosition,
	movePiece,
	placePiece,
	rotate,
	rotatePiece,
} from "./engine";

describe("createEmptyBoard", () => {
	it("creates a board with correct dimensions", () => {
		const board = createEmptyBoard();
		expect(board).toHaveLength(BOARD_HEIGHT);
		for (const row of board) {
			expect(row).toHaveLength(BOARD_WIDTH);
		}
	});

	it("fills the board with zeros", () => {
		const board = createEmptyBoard();
		for (const row of board) {
			for (const cell of row) {
				expect(cell).toBe(0);
			}
		}
	});
});

describe("createTetromino", () => {
	it("creates a T piece at the correct starting position", () => {
		const piece = createTetromino("T");
		expect(piece.type).toBe("T");
		expect(piece.position.row).toBe(0);
		expect(piece.position.col).toBe(3); // centered: (10 - 3) / 2 = 3
	});

	it("creates an I piece at the correct starting position", () => {
		const piece = createTetromino("I");
		expect(piece.type).toBe("I");
		expect(piece.shape).toHaveLength(4);
		expect(piece.position.col).toBe(3); // centered: (10 - 4) / 2 = 3
	});

	it("creates an O piece at the correct starting position", () => {
		const piece = createTetromino("O");
		expect(piece.type).toBe("O");
		expect(piece.shape).toHaveLength(2);
		expect(piece.position.col).toBe(4); // centered: (10 - 2) / 2 = 4
	});
});

describe("rotatePiece", () => {
	it("rotates a T piece clockwise", () => {
		const piece = createTetromino("T");
		const rotated = rotatePiece(piece);

		// Original T:      Rotated T:
		// [0,1,0]          [0,1,0]
		// [1,1,1]   ->     [0,1,1]
		// [0,0,0]          [0,1,0]
		expect(rotated.shape).toEqual([
			[0, 1, 0],
			[0, 1, 1],
			[0, 1, 0],
		]);
	});

	it("returns to original after 4 rotations", () => {
		const piece = createTetromino("T");
		let rotated = piece;
		for (let i = 0; i < 4; i++) {
			rotated = rotatePiece(rotated);
		}
		expect(rotated.shape).toEqual(piece.shape);
	});

	it("does not rotate O piece visually", () => {
		const piece = createTetromino("O");
		const rotated = rotatePiece(piece);
		expect(rotated.shape).toEqual(piece.shape);
	});
});

describe("isValidPosition", () => {
	it("returns true for a piece in a valid position on empty board", () => {
		const board = createEmptyBoard();
		const piece = createTetromino("T");
		expect(isValidPosition(board, piece)).toBe(true);
	});

	it("returns false when piece is out of bounds (left)", () => {
		const board = createEmptyBoard();
		const piece = createTetromino("T");
		piece.position.col = -2;
		expect(isValidPosition(board, piece)).toBe(false);
	});

	it("returns false when piece is out of bounds (right)", () => {
		const board = createEmptyBoard();
		const piece = createTetromino("T");
		piece.position.col = BOARD_WIDTH;
		expect(isValidPosition(board, piece)).toBe(false);
	});

	it("returns false when piece is out of bounds (bottom)", () => {
		const board = createEmptyBoard();
		const piece = createTetromino("T");
		piece.position.row = BOARD_HEIGHT;
		expect(isValidPosition(board, piece)).toBe(false);
	});

	it("returns false when piece overlaps with existing cells", () => {
		const board = createEmptyBoard();
		board[1][4] = "#fff";
		const piece = createTetromino("T");
		expect(isValidPosition(board, piece)).toBe(false);
	});
});

describe("placePiece", () => {
	it("places a piece on the board with correct color", () => {
		const board = createEmptyBoard();
		const piece = createTetromino("O");
		const newBoard = placePiece(board, piece);
		const color = TETROMINO_COLORS.O;

		expect(newBoard[0][4]).toBe(color);
		expect(newBoard[0][5]).toBe(color);
		expect(newBoard[1][4]).toBe(color);
		expect(newBoard[1][5]).toBe(color);
	});

	it("does not mutate the original board", () => {
		const board = createEmptyBoard();
		const piece = createTetromino("O");
		placePiece(board, piece);

		expect(board[0][4]).toBe(0);
	});
});

describe("clearLines", () => {
	it("clears a complete line", () => {
		const board = createEmptyBoard();
		// Fill the bottom row
		for (let c = 0; c < BOARD_WIDTH; c++) {
			board[BOARD_HEIGHT - 1][c] = "#fff";
		}

		const result = clearLines(board);
		expect(result.linesCleared).toBe(1);
		// Bottom row should now be empty (shifted down from empty top)
		for (const cell of result.board[BOARD_HEIGHT - 1]) {
			expect(cell).toBe(0);
		}
	});

	it("clears multiple lines at once", () => {
		const board = createEmptyBoard();
		for (let r = BOARD_HEIGHT - 2; r < BOARD_HEIGHT; r++) {
			for (let c = 0; c < BOARD_WIDTH; c++) {
				board[r][c] = "#fff";
			}
		}

		const result = clearLines(board);
		expect(result.linesCleared).toBe(2);
	});

	it("does not clear incomplete lines", () => {
		const board = createEmptyBoard();
		for (let c = 0; c < BOARD_WIDTH - 1; c++) {
			board[BOARD_HEIGHT - 1][c] = "#fff";
		}

		const result = clearLines(board);
		expect(result.linesCleared).toBe(0);
	});

	it("preserves rows above cleared lines", () => {
		const board = createEmptyBoard();
		// Fill bottom row completely
		for (let c = 0; c < BOARD_WIDTH; c++) {
			board[BOARD_HEIGHT - 1][c] = "#fff";
		}
		// Place a single cell on the row above
		board[BOARD_HEIGHT - 2][0] = "#f00";

		const result = clearLines(board);
		expect(result.linesCleared).toBe(1);
		// The cell that was at row BOARD_HEIGHT-2 should now be at BOARD_HEIGHT-1
		expect(result.board[BOARD_HEIGHT - 1][0]).toBe("#f00");
	});
});

describe("getDropInterval", () => {
	it("returns base interval at level 0", () => {
		expect(getDropInterval(0)).toBe(800);
	});

	it("decreases with higher levels", () => {
		expect(getDropInterval(5)).toBeLessThan(getDropInterval(0));
	});

	it("never goes below minimum", () => {
		expect(getDropInterval(100)).toBe(50);
	});
});

describe("calculateScore", () => {
	it("returns 0 for no lines cleared", () => {
		expect(calculateScore(0, 0)).toBe(0);
	});

	it("scores 100 for 1 line at level 0", () => {
		expect(calculateScore(1, 0)).toBe(100);
	});

	it("scores 800 for 4 lines (Tetris) at level 0", () => {
		expect(calculateScore(4, 0)).toBe(800);
	});

	it("multiplies by level + 1", () => {
		expect(calculateScore(1, 2)).toBe(300); // 100 * (2 + 1)
	});
});

describe("getGhostPosition", () => {
	it("drops piece to the bottom of an empty board", () => {
		const board = createEmptyBoard();
		const piece = createTetromino("O");
		const ghost = getGhostPosition(board, piece);

		expect(ghost.position.row).toBe(BOARD_HEIGHT - 2); // O is 2 tall
	});

	it("stops above existing pieces", () => {
		const board = createEmptyBoard();
		// Place a block at the bottom
		for (let c = 0; c < BOARD_WIDTH; c++) {
			board[BOARD_HEIGHT - 1][c] = "#fff";
		}
		const piece = createTetromino("O");
		const ghost = getGhostPosition(board, piece);

		expect(ghost.position.row).toBe(BOARD_HEIGHT - 3);
	});
});

describe("createInitialState", () => {
	it("creates a valid initial state", () => {
		const state = createInitialState();
		expect(state.board).toHaveLength(BOARD_HEIGHT);
		expect(state.currentPiece).not.toBeNull();
		expect(state.nextPiece).toBeDefined();
		expect(state.score).toBe(0);
		expect(state.level).toBe(0);
		expect(state.lines).toBe(0);
		expect(state.isGameOver).toBe(false);
		expect(state.isPaused).toBe(false);
	});
});

describe("movePiece", () => {
	it("moves piece left", () => {
		const state = createInitialState();
		const col = state.currentPiece?.position.col;
		const newState = movePiece(state, 0, -1);
		expect(newState.currentPiece?.position.col).toBe(col - 1);
	});

	it("moves piece right", () => {
		const state = createInitialState();
		const col = state.currentPiece?.position.col;
		const newState = movePiece(state, 0, 1);
		expect(newState.currentPiece?.position.col).toBe(col + 1);
	});

	it("moves piece down", () => {
		const state = createInitialState();
		const row = state.currentPiece?.position.row;
		const newState = movePiece(state, 1, 0);
		expect(newState.currentPiece?.position.row).toBe(row + 1);
	});

	it("does not move when game is over", () => {
		const state = { ...createInitialState(), isGameOver: true };
		const newState = movePiece(state, 0, -1);
		expect(newState).toBe(state);
	});

	it("does not move when paused", () => {
		const state = { ...createInitialState(), isPaused: true };
		const newState = movePiece(state, 0, -1);
		expect(newState).toBe(state);
	});

	it("locks piece when moving down is blocked", () => {
		const state = createInitialState();
		// Use a known piece (O) and hard drop to lock it
		const oPiece = createTetromino("O");
		const stateWithO = { ...state, currentPiece: oPiece };
		const dropped = hardDrop(stateWithO);
		// After hard drop, the board should have filled cells
		const hasFilledCells = dropped.board.some((row) =>
			row.some((cell) => cell !== 0),
		);
		expect(hasFilledCells).toBe(true);
		// The current piece should now be the next piece
		expect(dropped.currentPiece?.type).toBe(state.nextPiece.type);
	});
});

describe("rotate", () => {
	it("rotates the current piece", () => {
		const state = createInitialState();
		// Force a T piece for predictable testing
		const tPiece = createTetromino("T");
		const stateWithT = { ...state, currentPiece: tPiece };
		const rotated = rotate(stateWithT);
		expect(rotated.currentPiece?.shape).not.toEqual(tPiece.shape);
	});

	it("does not rotate when game is over", () => {
		const state = { ...createInitialState(), isGameOver: true };
		const newState = rotate(state);
		expect(newState).toBe(state);
	});

	it("does not rotate when paused", () => {
		const state = { ...createInitialState(), isPaused: true };
		const newState = rotate(state);
		expect(newState).toBe(state);
	});

	it("performs wall kick when rotation would go out of bounds", () => {
		const state = createInitialState();
		const iPiece = createTetromino("I");
		// Position I piece at the left wall
		iPiece.position.col = -1;
		const stateWithI = { ...state, currentPiece: iPiece };
		const rotated = rotate(stateWithI);
		// Should have wall kicked to a valid position
		if (rotated.currentPiece) {
			expect(isValidPosition(state.board, rotated.currentPiece)).toBe(true);
		}
	});
});

describe("hardDrop", () => {
	it("drops piece to the bottom and locks it", () => {
		const state = createInitialState();
		const dropped = hardDrop(state);
		// After hard drop, the piece is locked and a new piece spawns
		// The board should have cells filled at the bottom
		const hasFilledCells = dropped.board.some((row) =>
			row.some((cell) => cell !== 0),
		);
		expect(hasFilledCells).toBe(true);
	});

	it("awards points for distance dropped", () => {
		const state = createInitialState();
		const dropped = hardDrop(state);
		expect(dropped.score).toBeGreaterThan(0);
	});

	it("does not drop when game is over", () => {
		const state = { ...createInitialState(), isGameOver: true };
		const newState = hardDrop(state);
		expect(newState).toBe(state);
	});

	it("does not drop when paused", () => {
		const state = { ...createInitialState(), isPaused: true };
		const newState = hardDrop(state);
		expect(newState).toBe(state);
	});
});

describe("game over detection", () => {
	it("detects game over when new piece cannot be placed", () => {
		// Fill rows 2..BOARD_HEIGHT-1 with gaps (col 0 empty) so they don't clear
		const board = createEmptyBoard();
		for (let r = 2; r < BOARD_HEIGHT; r++) {
			for (let c = 1; c < BOARD_WIDTH; c++) {
				board[r][c] = "#fff";
			}
		}

		// Place an O piece at row 0 — it fits but can't move down
		const oPiece = createTetromino("O");
		oPiece.position.row = 0;
		oPiece.position.col = 4;

		// Create a next piece that will not fit (rows 0-1 occupied after lock)
		const nextPiece = createTetromino("I");

		const state = {
			...createInitialState(),
			board,
			currentPiece: oPiece,
			nextPiece,
		};

		// Moving down is blocked (row 2 cols 1-9 filled + O occupies cols 4-5),
		// so it locks the O piece at rows 0-1.
		// No lines clear (each row has col 0 empty).
		// The I piece spawns at row 0 and overlaps with the locked O => game over.
		const result = movePiece(state, 1, 0);
		expect(result.isGameOver).toBe(true);
	});
});

describe("line clearing with scoring", () => {
	it("increases score when lines are cleared on lock", () => {
		const state = createInitialState();
		// Set up a board where only one cell is missing in the bottom row
		const board = createEmptyBoard();
		for (let c = 0; c < BOARD_WIDTH; c++) {
			board[BOARD_HEIGHT - 1][c] = "#fff";
		}
		// Remove one cell that the O piece will fill
		board[BOARD_HEIGHT - 1][4] = 0;
		board[BOARD_HEIGHT - 1][5] = 0;

		const oPiece = createTetromino("O");
		// Position it right above the gap
		oPiece.position.row = BOARD_HEIGHT - 2;
		oPiece.position.col = 4;

		const setupState = {
			...state,
			board,
			currentPiece: oPiece,
		};

		// Hard drop should lock and clear the bottom line
		const result = hardDrop(setupState);
		expect(result.lines).toBeGreaterThan(0);
	});
});
