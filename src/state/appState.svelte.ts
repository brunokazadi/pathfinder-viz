import type { GridNode, NodeType, Coord, AlgorithmToken } from '../algorithms/IPathfindingAlgorithm';

// ─── Grid constants ────────────────────────────────────────────────────────────
export const ROWS = 20;
export const COLS = 45;
export const CELL_SIZE = 22; // px — canvas width = COLS * CELL_SIZE = 990px

// ─── Defaults ──────────────────────────────────────────────────────────────────
const DEFAULT_START: Coord = { row: 10, col: 4 };
const DEFAULT_END: Coord = { row: 10, col: 40 };

// ─── Helpers ───────────────────────────────────────────────────────────────────
function makeNode(row: number, col: number, type: NodeType = 'unvisited'): GridNode {
	return { row, col, type, previous: null, distance: Infinity };
}

function buildGrid(rows: number, cols: number, start: Coord, end: Coord): GridNode[][] {
	return Array.from({ length: rows }, (_, r) =>
		Array.from({ length: cols }, (_, c) => {
			let type: NodeType = 'unvisited';
			if (r === start.row && c === start.col) type = 'start';
			else if (r === end.row && c === end.col) type = 'end';
			return makeNode(r, c, type);
		})
	);
}

// ─── State class ───────────────────────────────────────────────────────────────
// Exported as a singleton. Svelte 5 `.svelte.ts` files run runes outside
// of components, so `$state` / `$derived` work here at module level via the class.
class AppState {
	// Core grid state
	rows = $state(ROWS);
	cols = $state(COLS);
	grid = $state<GridNode[][]>(buildGrid(ROWS, COLS, DEFAULT_START, DEFAULT_END));

	// Pathfinding control
	status = $state<'idle' | 'running' | 'finished'>('idle');
	speed = $state(25); // ms per step

	// Selected algorithm (extensible for Phase 2)
	algorithm = $state<'BFS' | 'DFS' | 'Dijkstra' | 'AStar'>('BFS');

	// Cursor positions — always kept in sync with the grid's typed nodes
	start = $state<Coord>({ ...DEFAULT_START });
	end = $state<Coord>({ ...DEFAULT_END });

	// Wall / start / end drawing mode
	drawMode = $state<'wall' | 'start' | 'end'>('wall');

	// Cancellation token: the algorithm closes over this object.
	// Replacing `token` creates a fresh token for the next run without
	// invalidating any reference the previous algorithm still holds.
	token: AlgorithmToken = { cancelled: false };

	// ── Mutations called by GridCanvas ──────────────────────────────────────────

	toggleWall(row: number, col: number): void {
		const node = this.grid[row][col];
		if (node.type === 'unvisited') node.type = 'wall';
		else if (node.type === 'wall') node.type = 'unvisited';
	}

	moveStart(row: number, col: number): void {
		const prev = this.grid[this.start.row][this.start.col];
		if (prev.type === 'start') prev.type = 'unvisited';
		this.start = { row, col };
		this.grid[row][col].type = 'start';
	}

	moveEnd(row: number, col: number): void {
		const prev = this.grid[this.end.row][this.end.col];
		if (prev.type === 'end') prev.type = 'unvisited';
		this.end = { row, col };
		this.grid[row][col].type = 'end';
	}

	// ── Lifecycle actions ────────────────────────────────────────────────────────

	/** Cancel any running algorithm and wipe the entire grid back to walls-only. */
	reset(): void {
		this.token.cancelled = true;
		this.token = { cancelled: false };
		this.grid = buildGrid(this.rows, this.cols, this.start, this.end);
		this.status = 'idle';
	}

	/**
	 * Cancel any running operation and reset all cells to unvisited (except
	 * start/end), clearing both walls and the visited/path overlay.
	 * Called before maze generators so they start on a blank canvas.
	 * Does NOT change `status` — the caller sets it to 'running'.
	 */
	prepareMaze(): void {
		this.token.cancelled = true;
		this.token = { cancelled: false };
		for (let r = 0; r < this.rows; r++) {
			for (let c = 0; c < this.cols; c++) {
				const node = this.grid[r][c];
				if (node.type !== 'start' && node.type !== 'end') {
					node.type = 'unvisited';
					node.distance = Infinity;
					node.previous = null;
				}
			}
		}
	}

	/**
	 * Cancel any running algorithm and clear only the visited / path overlay,
	 * leaving walls intact so the user can run another algorithm on the same maze.
	 */
	clearPath(): void {
		this.token.cancelled = true;
		this.token = { cancelled: false };
		for (let r = 0; r < this.rows; r++) {
			for (let c = 0; c < this.cols; c++) {
				const node = this.grid[r][c];
				if (node.type === 'visited' || node.type === 'path') {
					node.type = 'unvisited';
				}
			}
		}
		this.status = 'idle';
	}
}

export const appState = new AppState();
