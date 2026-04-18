export type NodeType = 'unvisited' | 'wall' | 'visited' | 'path' | 'start' | 'end';

export interface GridNode {
	row: number;
	col: number;
	type: NodeType;
	previous: GridNode | null;
	distance: number;
}

export interface Coord {
	row: number;
	col: number;
}

/**
 * A cancellation token shared between the caller and the running algorithm.
 * The caller sets `cancelled = true` to request early termination;
 * the algorithm checks it on every iteration.
 */
export interface AlgorithmToken {
	cancelled: boolean;
}

/**
 * Contract every pathfinding algorithm must satisfy.
 *
 * - Receives the live reactive grid, so mutations are visible to the UI immediately.
 * - Must `await sleep(getSpeed())` inside its main loop to yield to the renderer.
 * - Returns the final path (start → end) on success, or `null` if cancelled / no path.
 */
export interface IPathfindingAlgorithm {
	run(
		grid: GridNode[][],
		start: Coord,
		end: Coord,
		getSpeed: () => number,
		token: AlgorithmToken
	): Promise<GridNode[] | null>;
}
