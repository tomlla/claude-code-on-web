import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScoreBoard } from "./ScoreBoard";

describe("ScoreBoard", () => {
	it("displays the score", () => {
		render(<ScoreBoard score={1234} level={3} lines={15} />);
		expect(screen.getByText("1234")).toBeInTheDocument();
	});

	it("displays the level", () => {
		render(<ScoreBoard score={0} level={5} lines={0} />);
		expect(screen.getByText("5")).toBeInTheDocument();
	});

	it("displays the lines count", () => {
		render(<ScoreBoard score={0} level={0} lines={42} />);
		expect(screen.getByText("42")).toBeInTheDocument();
	});

	it("displays labels", () => {
		render(<ScoreBoard score={0} level={0} lines={0} />);
		expect(screen.getByText("Score")).toBeInTheDocument();
		expect(screen.getByText("Level")).toBeInTheDocument();
		expect(screen.getByText("Lines")).toBeInTheDocument();
	});
});
