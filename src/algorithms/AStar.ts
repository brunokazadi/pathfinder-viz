import type { GridNode, Coord, AlgorithmToken, IPathfindingAlgorithm } from './IPathfindingAlgorithm';
import { sleep } from '../utils/sleep';
import { getNeighbors, resetTraversal, tracePath } from '../utils/algorithmUtils';
import { MinHeap } from '../utils/MinHeap';

/**
 * A* search with Manhattan-distance heuristic.
 *
 * f(n) = g(n) + h(n)
 *   g(n) — exact cost from start (stored in node.distance)
 *   h(n) — Manhattan distance to end (admissible for 4-directional movement)
 *
 * Because h is both admissible and consistent, A* always finds the shortest
 * path and never needs to re-open a closed node.  The heuristic biases
 * exploration toward the goal, so far fewer cells are visited than BFS/Dijkstra —
 * this is clearly visible in the animation.
 */
export class AStar implements IPathfindingAlgorithm {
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

		// fScore lives only in the heap entries; we don't store it on nodes
		// to keep GridNode clean and avoid coupling the data model to A*.
		type Entry = [GridNode, number]; // [node, fScore]
		const heap = new MinHeap<Entry>(([, a], [, b]) => a - b);

		// closed set — once a node is settled we skip any stale heap entries
		const closed = new Set<GridNode>();

		heap.push([startNode, this.h(startNode, end)]);
		let found = false;

		while (heap.size > 0) {
			if (token.cancelled) return null;

			const [current] = heap.pop()!;

			// Stale entry (node already settled with a better g)
			if (closed.has(current)) continue;
			closed.add(current);

			if (current !== startNode && current !== endNode) {
				current.type = 'visited';
			}

			await sleep(getSpeed());

			if (current === endNode) {
				found = true;
				break;
			}

			for (const nb of getNeighbors(current, grid)) {
				if (closed.has(nb) || nb.type === 'wall') continue;

				const tentativeG = current.distance + 1;
				if (tentativeG < nb.distance) {
					nb.distance = tentativeG;
					nb.previous = current;
					heap.push([nb, tentativeG + this.h(nb, end)]);
				}
			}
		}

		return found ? tracePath(startNode, endNode, getSpeed, token) : null;
	}

	/** Manhattan distance — tight lower bound for 4-directional grids. */
	private h(node: GridNode, end: Coord): number {
		return Math.abs(node.row - end.row) + Math.abs(node.col - end.col);
	}
}
