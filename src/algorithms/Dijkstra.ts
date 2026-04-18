import type { GridNode, Coord, AlgorithmToken, IPathfindingAlgorithm } from './IPathfindingAlgorithm';
import { sleep } from '../utils/sleep';
import { getNeighbors, resetTraversal, tracePath } from '../utils/algorithmUtils';
import { MinHeap } from '../utils/MinHeap';

/**
 * Dijkstra's algorithm with a binary min-heap.
 *
 * On a uniform-weight grid every edge costs 1, so the exploration frontier is
 * identical to BFS.  The distinction becomes visible once weighted cells
 * (Phase 3) are introduced — Dijkstra will route *around* heavy terrain while
 * BFS ignores weight entirely.
 *
 * Lazy-deletion strategy: nodes may appear in the heap more than once after a
 * distance relaxation.  Stale entries are detected by comparing the popped
 * distance against the recorded best and silently skipped.
 */
export class Dijkstra implements IPathfindingAlgorithm {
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

		// Heap entries: [node, tentative distance at time of insertion]
		type Entry = [GridNode, number];
		const heap = new MinHeap<Entry>(([, a], [, b]) => a - b);
		heap.push([startNode, 0]);

		let found = false;

		while (heap.size > 0) {
			if (token.cancelled) return null;

			const [current, dist] = heap.pop()!;

			// Stale entry — a shorter path to this node was already processed
			if (dist > current.distance) continue;

			if (current !== startNode && current !== endNode) {
				current.type = 'visited';
			}

			await sleep(getSpeed());

			if (current === endNode) {
				found = true;
				break;
			}

			for (const nb of getNeighbors(current, grid)) {
				if (nb.type === 'wall') continue;
				const newDist = current.distance + 1; // weight = 1 for all edges
				if (newDist < nb.distance) {
					nb.distance = newDist;
					nb.previous = current;
					heap.push([nb, newDist]);
				}
			}
		}

		return found ? tracePath(startNode, endNode, getSpeed, token) : null;
	}
}
