# Tetris Web Game

A classic Tetris game built with HTML, CSS, and JavaScript.

## Features

- **Home Page** - Landing page with navigation to play or view high scores
- **Play** - Full Tetris game with all 7 piece types, line clearing, and scoring
- **High Scores** - Top 10 scores saved in your browser (localStorage)

## How to Run

Open `index.html` in a web browser. No server required—it runs locally.

For the best experience, use a local server (e.g. Live Server extension in VS Code) to avoid potential CORS issues.

## Controls

| Key | Action |
|-----|--------|
| ← → | Move piece left/right |
| ↑ | Rotate piece |
| ↓ | Soft drop (faster fall) |
| Space | Hard drop (instant drop) |

## Scoring

- 1 line: 100 × level
- 2 lines: 300 × level
- 3 lines: 500 × level
- 4 lines (Tetris): 800 × level
- Soft drop: 1 point per cell × level
- Level increases every 10 lines cleared
