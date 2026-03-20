// High Scores - Load and display from localStorage
const scoresList = document.getElementById('scoresList');

function loadHighScores() {
  const scores = JSON.parse(localStorage.getItem('tetrisHighScores') || '[]');

  if (scores.length === 0) {
    scoresList.innerHTML = '<div class="no-scores">No scores yet. Be the first to play!</div>';
    return;
  }

  scoresList.innerHTML = scores.map((entry, index) => {
    const rank = index + 1;
    const rankClass = rank <= 3 ? `rank-${rank}` : '';
    return `
      <div class="score-item ${rankClass}">
        <span class="score-rank">#${rank}</span>
        <span class="score-name">${escapeHtml(entry.name)}</span>
        <span class="score-value">${entry.score.toLocaleString()}</span>
      </div>
    `;
  }).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

loadHighScores();
