import type { TetrominoType } from "./types";

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const CELL_SIZE = 30;

export const TETROMINO_SHAPES: Record<TetrominoType, number[][]> = {
	I: [
		[0, 0, 0, 0],
		[1, 1, 1, 1],
		[0, 0, 0, 0],
		[0, 0, 0, 0],
	],
	O: [
		[1, 1],
		[1, 1],
	],
	T: [
		[0, 1, 0],
		[1, 1, 1],
		[0, 0, 0],
	],
	S: [
		[0, 1, 1],
		[1, 1, 0],
		[0, 0, 0],
	],
	Z: [
		[1, 1, 0],
		[0, 1, 1],
		[0, 0, 0],
	],
	J: [
		[1, 0, 0],
		[1, 1, 1],
		[0, 0, 0],
	],
	L: [
		[0, 0, 1],
		[1, 1, 1],
		[0, 0, 0],
	],
};

export const TETROMINO_COLORS: Record<TetrominoType, string> = {
	I: "#00f0f0",
	O: "#f0f000",
	T: "#a000f0",
	S: "#00f000",
	Z: "#f00000",
	J: "#0000f0",
	L: "#f0a000",
};

export const POINTS_PER_LINE = [0, 100, 300, 500, 800];

export const LINES_PER_LEVEL = 10;

export const BASE_DROP_INTERVAL = 800;
export const MIN_DROP_INTERVAL = 50;
export const DROP_INTERVAL_DECREASE = 50;
