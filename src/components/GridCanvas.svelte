<script lang="ts">
	import { appState, CELL_SIZE } from '../state/appState.svelte';
	import { drawGrid } from '../utils/canvasDraw';

	// `$state` makes `canvasEl` reactive so the `$effect` below can depend on it
	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let ctx: CanvasRenderingContext2D | null = null;
	let initialized = false;

	// Mouse state (plain vars — no need to be reactive)
	let isMouseDown = false;
	let lastCell: { row: number; col: number } | null = null;

	/**
	 * This effect fires:
	 *   1. When `canvasEl` is first set (element mounts) → initialise dimensions + ctx.
	 *   2. Whenever any `grid[r][c].type` changes → redraw.
	 *
	 * Because `drawGrid` accesses every `node.type` through Svelte 5 Proxies,
	 * the effect subscribes to every node — each algorithm step triggers exactly
	 * one canvas repaint after the `await sleep()` yields control.
	 */
	$effect(() => {
		if (!canvasEl) return;

		if (!initialized) {
			canvasEl.width = appState.cols * CELL_SIZE;
			canvasEl.height = appState.rows * CELL_SIZE;
			ctx = canvasEl.getContext('2d');
			initialized = true;
		}

		if (!ctx) return;
		drawGrid(ctx, appState.grid, CELL_SIZE);
	});

	// ─── Mouse interaction helpers ──────────────────────────────────────────────

	function cellAt(e: MouseEvent): { row: number; col: number } | null {
		if (!canvasEl) return null;
		const rect = canvasEl.getBoundingClientRect();
		// Scale mouse coords to canvas resolution (handles CSS scaling)
		const scaleX = canvasEl.width / rect.width;
		const scaleY = canvasEl.height / rect.height;
		const col = Math.floor(((e.clientX - rect.left) * scaleX) / CELL_SIZE);
		const row = Math.floor(((e.clientY - rect.top) * scaleY) / CELL_SIZE);
		if (row < 0 || row >= appState.rows || col < 0 || col >= appState.cols) return null;
		return { row, col };
	}

	function interact(cell: { row: number; col: number }): void {
		// Block drawing while the algorithm is running
		if (appState.status === 'running') return;

		const { row, col } = cell;
		const node = appState.grid[row][col];

		if (appState.drawMode === 'start') {
			if (node.type !== 'end') appState.moveStart(row, col);
		} else if (appState.drawMode === 'end') {
			if (node.type !== 'start') appState.moveEnd(row, col);
		} else {
			// Wall mode: only toggle on plain cells
			if (node.type === 'unvisited' || node.type === 'wall') {
				appState.toggleWall(row, col);
			}
		}
	}

	function onMouseDown(e: MouseEvent): void {
		isMouseDown = true;
		const cell = cellAt(e);
		if (cell) {
			lastCell = cell;
			interact(cell);
		}
	}

	function onMouseMove(e: MouseEvent): void {
		if (!isMouseDown) return;
		const cell = cellAt(e);
		if (!cell) return;
		// Skip if still on the same cell (prevents rapid-fire toggles)
		if (lastCell && cell.row === lastCell.row && cell.col === lastCell.col) return;
		lastCell = cell;
		interact(cell);
	}

	function onMouseUp(): void {
		isMouseDown = false;
		lastCell = null;
	}
</script>

<canvas
	bind:this={canvasEl}
	onmousedown={onMouseDown}
	onmousemove={onMouseMove}
	onmouseup={onMouseUp}
	onmouseleave={onMouseUp}
	class="block border-2 border-gray-600 rounded cursor-crosshair select-none"
	style="max-width: 100%; height: auto;"
></canvas>
