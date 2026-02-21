type ScoreBoardProps = {
	score: number;
	level: number;
	lines: number;
};

export function ScoreBoard({ score, level, lines }: ScoreBoardProps) {
	return (
		<div className="scoreboard" data-testid="scoreboard">
			<div className="scoreboard__item">
				<h3>Score</h3>
				<span>{score}</span>
			</div>
			<div className="scoreboard__item">
				<h3>Level</h3>
				<span>{level}</span>
			</div>
			<div className="scoreboard__item">
				<h3>Lines</h3>
				<span>{lines}</span>
			</div>
		</div>
	);
}
