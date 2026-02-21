import {
	BOARD_HEIGHT,
	BOARD_WIDTH,
	CELL_SIZE,
	TETROMINO_COLORS,
} from "../game/constants";
import { getGhostPosition } from "../game/engine";
import type { Board as BoardType, Tetromino } from "../game/types";
import { Cell } from "./Cell";

type BoardProps = {
	board: BoardType;
	currentPiece: Tetromino | null;
};

export function Board({ board, currentPiece }: BoardProps) {
	const ghost = currentPiece ? getGhostPosition(board, currentPiece) : null;

	const getCellValue = (row: number, col: number) => {
		// Check current piece
		if (currentPiece) {
			const pr = row - currentPiece.position.row;
			const pc = col - currentPiece.position.col;
			if (
				pr >= 0 &&
				pr < currentPiece.shape.length &&
				pc >= 0 &&
				pc < currentPiece.shape[0].length &&
				currentPiece.shape[pr][pc] !== 0
			) {
				return { value: TETROMINO_COLORS[currentPiece.type], ghost: false };
			}
		}

		// Check ghost piece
		if (ghost) {
			const gr = row - ghost.position.row;
			const gc = col - ghost.position.col;
			if (
				gr >= 0 &&
				gr < ghost.shape.length &&
				gc >= 0 &&
				gc < ghost.shape[0].length &&
				ghost.shape[gr][gc] !== 0
			) {
				return { value: TETROMINO_COLORS[ghost.type], ghost: true };
			}
		}

		return { value: board[row][col], ghost: false };
	};

	return (
		<div
			className="board"
			style={{
				width: BOARD_WIDTH * CELL_SIZE,
				height: BOARD_HEIGHT * CELL_SIZE,
			}}
			data-testid="board"
		>
			{Array.from({ length: BOARD_HEIGHT }, (_, row) =>
				Array.from({ length: BOARD_WIDTH }, (_, col) => {
					const { value, ghost } = getCellValue(row, col);
					return <Cell key={`${row}-${col}`} value={value} ghost={ghost} />;
				}),
			)}
		</div>
	);
}
