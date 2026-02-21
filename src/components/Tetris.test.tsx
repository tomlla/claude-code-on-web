import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Tetris } from "./Tetris";

describe("Tetris component", () => {
	it("renders the game board", () => {
		render(<Tetris />);
		expect(screen.getByTestId("board")).toBeInTheDocument();
	});

	it("renders the next piece preview", () => {
		render(<Tetris />);
		expect(screen.getByTestId("next-piece")).toBeInTheDocument();
	});

	it("renders the scoreboard", () => {
		render(<Tetris />);
		expect(screen.getByTestId("scoreboard")).toBeInTheDocument();
	});

	it("displays initial score of 0", () => {
		render(<Tetris />);
		const scoreboard = screen.getByTestId("scoreboard");
		expect(scoreboard).toHaveTextContent("0");
	});

	it("displays controls section", () => {
		render(<Tetris />);
		expect(screen.getByText("Controls")).toBeInTheDocument();
	});
});
