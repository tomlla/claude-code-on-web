import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GameOverlay } from "./GameOverlay";

describe("GameOverlay", () => {
	it("renders nothing when not paused and not game over", () => {
		const { container } = render(
			<GameOverlay
				isGameOver={false}
				isPaused={false}
				score={0}
				onRestart={vi.fn()}
				onTogglePause={vi.fn()}
			/>,
		);
		expect(container.firstChild).toBeNull();
	});

	it("shows game over screen with score", () => {
		render(
			<GameOverlay
				isGameOver={true}
				isPaused={false}
				score={1500}
				onRestart={vi.fn()}
				onTogglePause={vi.fn()}
			/>,
		);
		expect(screen.getByText("Game Over")).toBeInTheDocument();
		expect(screen.getByText("Score: 1500")).toBeInTheDocument();
		expect(screen.getByText("Play Again")).toBeInTheDocument();
	});

	it("calls onRestart when Play Again is clicked", () => {
		const onRestart = vi.fn();
		render(
			<GameOverlay
				isGameOver={true}
				isPaused={false}
				score={0}
				onRestart={onRestart}
				onTogglePause={vi.fn()}
			/>,
		);
		fireEvent.click(screen.getByText("Play Again"));
		expect(onRestart).toHaveBeenCalledOnce();
	});

	it("shows paused screen", () => {
		render(
			<GameOverlay
				isGameOver={false}
				isPaused={true}
				score={0}
				onRestart={vi.fn()}
				onTogglePause={vi.fn()}
			/>,
		);
		expect(screen.getByText("Paused")).toBeInTheDocument();
		expect(screen.getByText("Resume")).toBeInTheDocument();
	});

	it("calls onTogglePause when Resume is clicked", () => {
		const onTogglePause = vi.fn();
		render(
			<GameOverlay
				isGameOver={false}
				isPaused={true}
				score={0}
				onRestart={vi.fn()}
				onTogglePause={onTogglePause}
			/>,
		);
		fireEvent.click(screen.getByText("Resume"));
		expect(onTogglePause).toHaveBeenCalledOnce();
	});
});
