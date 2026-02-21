export type CellValue = 0 | string;

export type Board = CellValue[][];

export type Position = {
	row: number;
	col: number;
};

export type TetrominoType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export type Tetromino = {
	type: TetrominoType;
	shape: number[][];
	position: Position;
};

export type GameState = {
	board: Board;
	currentPiece: Tetromino | null;
	nextPiece: Tetromino;
	score: number;
	level: number;
	lines: number;
	isGameOver: boolean;
	isPaused: boolean;
};

export type GameAction =
	| "MOVE_LEFT"
	| "MOVE_RIGHT"
	| "MOVE_DOWN"
	| "ROTATE"
	| "HARD_DROP"
	| "TOGGLE_PAUSE"
	| "RESTART";
