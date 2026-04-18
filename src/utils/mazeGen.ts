import type { GridNode, Coord, AlgorithmToken } from '../algorithms/IPathfindingAlgorithm';
import { sleep } from './sleep';

// ─── Random walls ─────────────────────────────────────────────────────────────

/**
 * Scatter walls at random with ~32% density.
 * Synchronous — instant visual update via Svelte's batched reactivity.
 */
export function randomWalls(grid: GridNode[][], start: Coord, end: Coord): void {
	for (const row of grid) {
		for (const node of row) {
			if (node.type === 'start' || node.type === 'end') continue;
			node.type = Math.random() < 0.32 ? 'wall' : 'unvisited';
		}
	}
	// Ensure start/end neighbours are clear so a path always exists to begin with
	clearRing(grid, start, 1);
	clearRing(grid, end, 1);
}

// ─── Recursive division ───────────────────────────────────────────────────────

type Room = { r1: number; c1: number; r2: number; c2: number };

/**
 * Animated recursive-division maze.
 *
 * Works on an open (all-unvisited) grid.  Iteratively splits chambers with a
 * wall + single passage until chambers are too narrow to subdivide.  Because
 * every wall has exactly one gap, the resulting maze is always fully connected.
 *
 * Uses a queue (BFS room order) so the macro-structure appears before fine
 * detail — this looks great as an animation.
 */
export async function recursiveDivision(
	grid: GridNode[][],
	start: Coord,
	end: Coord,
	getSpeed: () => number,
	token: AlgorithmToken
): Promise<void> {
	const rows = grid.length;
	const cols = grid[0].length;

	const queue: Room[] = [{ r1: 0, c1: 0, r2: rows - 1, c2: cols - 1 }];

	while (queue.length > 0) {
		if (token.cancelled) return;

		const { r1, c1, r2, c2 } = queue.shift()!;
		const height = r2 - r1; // ≥ 2 needed for a horizontal wall
		const width = c2 - c1; // ≥ 2 needed for a vertical wall

		const canH = height >= 2;
		const canV = width >= 2;
		if (!canH && !canV) continue;

		// Prefer the longer axis; break ties randomly
		const horizontal =
			canH && (!canV || (height === width ? Math.random() < 0.5 : height > width));

		if (horizontal) {
			// Wall spans the full width; passage is a random column gap
			const wallRow = r1 + 1 + Math.floor(Math.random() * (height - 1));
			const passCol = c1 + Math.floor(Math.random() * (width + 1));

			for (let c = c1; c <= c2; c++) {
				if (token.cancelled) return;
				if (c === passCol) continue;
				const node = grid[wallRow][c];
				if (node.type !== 'start' && node.type !== 'end') {
					node.type = 'wall';
					await sleep(Math.max(1, Math.floor(getSpeed() / 6)));
				}
			}

			queue.push({ r1, c1, r2: wallRow - 1, c2 });
			queue.push({ r1: wallRow + 1, c1, r2, c2 });
		} else {
			// Wall spans the full height; passage is a random row gap
			const wallCol = c1 + 1 + Math.floor(Math.random() * (width - 1));
			const passRow = r1 + Math.floor(Math.random() * (height + 1));

			for (let r = r1; r <= r2; r++) {
				if (token.cancelled) return;
				if (r === passRow) continue;
				const node = grid[r][wallCol];
				if (node.type !== 'start' && node.type !== 'end') {
					node.type = 'wall';
					await sleep(Math.max(1, Math.floor(getSpeed() / 6)));
				}
			}

			queue.push({ r1, c1, r2, c2: wallCol - 1 });
			queue.push({ r1, c1: wallCol + 1, r2, c2 });
		}
	}
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Clear a square ring around `center` of the given radius. */
function clearRing(grid: GridNode[][], center: Coord, radius: number): void {
	const rows = grid.length;
	const cols = grid[0].length;
	for (let dr = -radius; dr <= radius; dr++) {
		for (let dc = -radius; dc <= radius; dc++) {
			const r = center.row + dr;
			const c = center.col + dc;
			if (r >= 0 && r < rows && c >= 0 && c < cols) {
				const node = grid[r][c];
				if (node.type === 'wall') node.type = 'unvisited';
			}
		}
	}
}
