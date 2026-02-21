import { CELL_SIZE } from "../game/constants";
import type { CellValue } from "../game/types";

type CellProps = {
	value: CellValue;
	ghost?: boolean;
};

export function Cell({ value, ghost }: CellProps) {
	const isEmpty = value === 0;
	const color = typeof value === "string" ? value : undefined;

	return (
		<div
			className={`cell${isEmpty ? " cell--empty" : " cell--filled"}${ghost ? " cell--ghost" : ""}`}
			style={{
				width: CELL_SIZE,
				height: CELL_SIZE,
				backgroundColor: ghost ? "transparent" : (color ?? "#111"),
				borderColor: ghost
					? (color ?? "#555")
					: isEmpty
						? "#222"
						: (color ?? "#555"),
			}}
		/>
	);
}
