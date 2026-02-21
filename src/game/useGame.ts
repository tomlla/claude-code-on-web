import { useCallback, useEffect, useRef, useState } from "react";
import {
	createInitialState,
	getDropInterval,
	hardDrop,
	movePiece,
	rotate,
} from "./engine";
import type { GameAction, GameState } from "./types";

export function useGame() {
	const [state, setState] = useState<GameState>(createInitialState);
	const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

	const dispatch = useCallback((action: GameAction) => {
		setState((prev) => {
			switch (action) {
				case "MOVE_LEFT":
					return movePiece(prev, 0, -1);
				case "MOVE_RIGHT":
					return movePiece(prev, 0, 1);
				case "MOVE_DOWN":
					return movePiece(prev, 1, 0);
				case "ROTATE":
					return rotate(prev);
				case "HARD_DROP":
					return hardDrop(prev);
				case "TOGGLE_PAUSE":
					if (prev.isGameOver) return prev;
					return { ...prev, isPaused: !prev.isPaused };
				case "RESTART":
					return createInitialState();
				default:
					return prev;
			}
		});
	}, []);

	// Auto-drop timer
	useEffect(() => {
		if (timerRef.current) {
			clearInterval(timerRef.current);
			timerRef.current = null;
		}

		if (state.isGameOver || state.isPaused) return;

		const interval = getDropInterval(state.level);
		timerRef.current = setInterval(() => {
			dispatch("MOVE_DOWN");
		}, interval);

		return () => {
			if (timerRef.current) {
				clearInterval(timerRef.current);
			}
		};
	}, [state.level, state.isGameOver, state.isPaused, dispatch]);

	// Keyboard input
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			switch (e.key) {
				case "ArrowLeft":
					e.preventDefault();
					dispatch("MOVE_LEFT");
					break;
				case "ArrowRight":
					e.preventDefault();
					dispatch("MOVE_RIGHT");
					break;
				case "ArrowDown":
					e.preventDefault();
					dispatch("MOVE_DOWN");
					break;
				case "ArrowUp":
					e.preventDefault();
					dispatch("ROTATE");
					break;
				case " ":
					e.preventDefault();
					dispatch("HARD_DROP");
					break;
				case "p":
				case "P":
					dispatch("TOGGLE_PAUSE");
					break;
				case "r":
				case "R":
					if (e.ctrlKey || e.metaKey) break;
					dispatch("RESTART");
					break;
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [dispatch]);

	return { state, dispatch };
}
