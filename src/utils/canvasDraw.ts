import type { GridNode, NodeType } from '../algorithms/IPathfindingAlgorithm';

const NODE_COLORS: Record<NodeType, string> = {
	unvisited: '#f9fafb', // gray-50
	wall: '#111827', // gray-900
	visited: '#93c5fd', // blue-300
	path: '#fbbf24', // amber-400
	start: '#10b981', // emerald-500
	end: '#ef4444' // red-500
};

const GRID_LINE_COLOR = '#d1d5db'; // gray-300

/**
 * Full grid redraw onto `ctx`.
 * Called from a Svelte `$effect` — every access to `grid[r][c].type` inside
 * here is tracked, so the effect re-fires whenever any node changes.
 */
export function drawGrid(
	ctx: CanvasRenderingContext2D,
	grid: GridNode[][],
	cellSize: number
): void {
	const rows = grid.length;
	if (rows === 0) return;
	const cols = grid[0].length;

	ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			const node = grid[r][c];
			const x = c * cellSize;
			const y = r * cellSize;

			ctx.fillStyle = NODE_COLORS[node.type];
			ctx.fillRect(x, y, cellSize, cellSize);
		}
	}

	// Grid lines drawn in a single path for performance
	ctx.beginPath();
	ctx.strokeStyle = GRID_LINE_COLOR;
	ctx.lineWidth = 0.5;

	for (let r = 0; r <= rows; r++) {
		ctx.moveTo(0, r * cellSize);
		ctx.lineTo(cols * cellSize, r * cellSize);
	}
	for (let c = 0; c <= cols; c++) {
		ctx.moveTo(c * cellSize, 0);
		ctx.lineTo(c * cellSize, rows * cellSize);
	}

	ctx.stroke();
}
