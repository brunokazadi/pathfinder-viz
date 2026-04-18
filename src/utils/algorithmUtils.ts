import type { GridNode, AlgorithmToken } from '../algorithms/IPathfindingAlgorithm';
import { sleep } from './sleep';

/** 4-directional neighbours — the same logic every algorithm needs. */
export function getNeighbors(node: GridNode, grid: GridNode[][]): GridNode[] {
	const { row, col } = node;
	const maxRow = grid.length - 1;
	const maxCol = grid[0].length - 1;
	const out: GridNode[] = [];
	if (row > 0) out.push(grid[row - 1][col]);
	if (row < maxRow) out.push(grid[row + 1][col]);
	if (col > 0) out.push(grid[row][col - 1]);
	if (col < maxCol) out.push(grid[row][col + 1]);
	return out;
}

/**
 * Wipe `distance` and `previous` on every node before a fresh algorithm run.
 * Node *types* (walls, start, end) are untouched.
 */
export function resetTraversal(grid: GridNode[][]): void {
	for (const row of grid) {
		for (const node of row) {
			node.distance = Infinity;
			node.previous = null;
		}
	}
}

/**
 * Walk the `previous` chain from `endNode` back to `startNode` and animate
 * each intermediate node turning gold.  Returns the full ordered path, or
 * `null` if the token was cancelled mid-animation.
 */
export async function tracePath(
	startNode: GridNode,
	endNode: GridNode,
	getSpeed: () => number,
	token: AlgorithmToken
): Promise<GridNode[] | null> {
	const path: GridNode[] = [];
	let cursor: GridNode | null = endNode;
	while (cursor !== null) {
		path.unshift(cursor);
		cursor = cursor.previous;
	}

	for (const node of path) {
		if (token.cancelled) return null;
		if (node !== startNode && node !== endNode) {
			node.type = 'path';
			await sleep(getSpeed() * 2);
		}
	}

	return path;
}
