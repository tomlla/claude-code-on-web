type GameOverlayProps = {
	isGameOver: boolean;
	isPaused: boolean;
	score: number;
	onRestart: () => void;
	onTogglePause: () => void;
};

export function GameOverlay({
	isGameOver,
	isPaused,
	score,
	onRestart,
	onTogglePause,
}: GameOverlayProps) {
	if (!isGameOver && !isPaused) return null;

	return (
		<div className="overlay" data-testid="overlay">
			<div className="overlay__content">
				{isGameOver ? (
					<>
						<h2>Game Over</h2>
						<p className="overlay__score">Score: {score}</p>
						<button type="button" onClick={onRestart}>
							Play Again
						</button>
					</>
				) : (
					<>
						<h2>Paused</h2>
						<button type="button" onClick={onTogglePause}>
							Resume
						</button>
					</>
				)}
			</div>
		</div>
	);
}
