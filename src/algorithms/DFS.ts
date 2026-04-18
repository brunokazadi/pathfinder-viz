import type { GridNode, Coord, AlgorithmToken, IPathfindingAlgorithm } from './IPathfindingAlgorithm';
import { sleep } from '../utils/sleep';
import { getNeighbors, resetTraversal, tracePath } from '../utils/algorithmUtils';

/**
 * Iterative Depth-First Search.
 *
 * DFS does NOT guarantee the shortest path — it commits to the first path it
 * finds by always expanding the most recently discovered node (LIFO stack).
 * On a grid this produces a characteristic "snake" exploration that can tunnel
 * far from the goal before backtracking.
 */
export class DFS implements IPathfindingAlgorithm {
	async run(
		grid: GridNode[][],
		start: Coord,
		end: Coord,
		getSpeed: () => number,
		token: AlgorithmToken
	): Promise<GridNode[] | null> {
		resetTraversal(grid);

		const startNode = grid[start.row][start.col];
		const endNode = grid[end.row][end.col];

		startNode.distance = 0;

		// Stack — push start; LIFO order drives depth-first exploration
		const stack: GridNode[] = [startNode];
		let found = false;

		while (stack.length > 0) {
			if (token.cancelled) return null;

			const current = stack.pop()!;

			if (current !== startNode && current !== endNode) {
				current.type = 'visited';
			}

			await sleep(getSpeed());

			if (current === endNode) {
				found = true;
				break;
			}

			// Push neighbours in a fixed order; LIFO means the *last* pushed
			// neighbour is explored first — gives a consistent left/down bias
			// that creates the distinctive deep-tunnelling DFS pattern.
			for (const nb of getNeighbors(current, grid)) {
				if (nb.distance === Infinity && nb.type !== 'wall') {
					nb.previous = current;
					nb.distance = current.distance + 1;
					stack.push(nb);
				}
			}
		}

		return found ? tracePath(startNode, endNode, getSpeed, token) : null;
	}
}
