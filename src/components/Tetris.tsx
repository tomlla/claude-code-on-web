import { useGame } from "../game/useGame";
import { Board } from "./Board";
import { GameOverlay } from "./GameOverlay";
import { NextPiece } from "./NextPiece";
import { ScoreBoard } from "./ScoreBoard";

export function Tetris() {
	const { state, dispatch } = useGame();

	return (
		<div className="tetris" data-testid="tetris">
			<div className="tetris__board-wrapper">
				<Board board={state.board} currentPiece={state.currentPiece} />
				<GameOverlay
					isGameOver={state.isGameOver}
					isPaused={state.isPaused}
					score={state.score}
					onRestart={() => dispatch("RESTART")}
					onTogglePause={() => dispatch("TOGGLE_PAUSE")}
				/>
			</div>
			<div className="tetris__sidebar">
				<NextPiece piece={state.nextPiece} />
				<ScoreBoard
					score={state.score}
					level={state.level}
					lines={state.lines}
				/>
				<div className="tetris__controls">
					<h3>Controls</h3>
					<ul>
						<li>
							<kbd>&larr;</kbd> <kbd>&rarr;</kbd> Move
						</li>
						<li>
							<kbd>&darr;</kbd> Soft drop
						</li>
						<li>
							<kbd>&uarr;</kbd> Rotate
						</li>
						<li>
							<kbd>Space</kbd> Hard drop
						</li>
						<li>
							<kbd>P</kbd> Pause
						</li>
						<li>
							<kbd>R</kbd> Restart
						</li>
					</ul>
				</div>
			</div>
		</div>
	);
}
