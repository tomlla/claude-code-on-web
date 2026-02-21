import { CELL_SIZE, TETROMINO_COLORS } from "../game/constants";
import type { Tetromino } from "../game/types";
import { Cell } from "./Cell";

type NextPieceProps = {
	piece: Tetromino;
};

export function NextPiece({ piece }: NextPieceProps) {
	const size = piece.shape.length;

	return (
		<div className="next-piece" data-testid="next-piece">
			<h3>Next</h3>
			<div
				className="next-piece__grid"
				style={{
					width: size * CELL_SIZE,
					height: size * CELL_SIZE,
				}}
			>
				{piece.shape.flatMap((row, r) =>
					row.map((cell, c) => (
						<Cell
							key={`${r}-${c}`}
							value={cell ? TETROMINO_COLORS[piece.type] : 0}
						/>
					)),
				)}
			</div>
		</div>
	);
}
