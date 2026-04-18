import type { GridNode, Coord, AlgorithmToken, IPathfindingAlgorithm } from './IPathfindingAlgorithm';
import { sleep } from '../utils/sleep';
import { getNeighbors, resetTraversal, tracePath } from '../utils/algorithmUtils';

export class BFS implements IPathfindingAlgorithm {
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
		const queue: GridNode[] = [startNode];
		let found = false;

		while (queue.length > 0) {
			if (token.cancelled) return null;

			const current = queue.shift()!;

			if (current !== startNode && current !== endNode) {
				current.type = 'visited';
			}

			await sleep(getSpeed());

			if (current === endNode) {
				found = true;
				break;
			}

			for (const nb of getNeighbors(current, grid)) {
				// `distance < Infinity` means already enqueued — skip
				if (nb.distance === Infinity && nb.type !== 'wall') {
					nb.previous = current;
					nb.distance = current.distance + 1;
					queue.push(nb);
				}
			}
		}

		return found ? tracePath(startNode, endNode, getSpeed, token) : null;
	}
}
