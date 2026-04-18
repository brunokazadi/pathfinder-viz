<script lang="ts">
	import { appState } from '../state/appState.svelte';
	import { BFS } from '../algorithms/BFS';
	import { DFS } from '../algorithms/DFS';
	import { Dijkstra } from '../algorithms/Dijkstra';
	import { AStar } from '../algorithms/AStar';
	import { randomWalls, recursiveDivision } from '../utils/mazeGen';

	// ─── Algorithm descriptions ─────────────────────────────────────────────────

	const ALGO_INFO: Record<typeof appState.algorithm, { label: string; note: string }> = {
		BFS: {
			label: 'Breadth-First Search',
			note: 'Guarantees shortest path · Unweighted'
		},
		DFS: {
			label: 'Depth-First Search',
			note: 'Does NOT guarantee shortest path · Unweighted'
		},
		Dijkstra: {
			label: "Dijkstra's Algorithm",
			note: 'Guarantees shortest path · Weighted (all edges = 1 here)'
		},
		AStar: {
			label: 'A* Search',
			note: 'Guarantees shortest path · Heuristic-guided (fastest on grids)'
		}
	};

	// ─── Visualize ──────────────────────────────────────────────────────────────

	async function visualize(): Promise<void> {
		if (appState.status === 'running') return;
		appState.status = 'running';

		let algo;
		switch (appState.algorithm) {
			case 'DFS':
				algo = new DFS();
				break;
			case 'Dijkstra':
				algo = new Dijkstra();
				break;
			case 'AStar':
				algo = new AStar();
				break;
			default:
				algo = new BFS();
		}

		const result = await algo.run(
			appState.grid,
			appState.start,
			appState.end,
			() => appState.speed,
			appState.token
		);

		appState.status = result !== null ? 'finished' : 'idle';
	}

	// ─── Maze generators ────────────────────────────────────────────────────────

	async function generateMaze(type: 'random' | 'recursive'): Promise<void> {
		if (appState.status === 'running') return;
		appState.prepareMaze();
		appState.status = 'running';

		if (type === 'random') {
			randomWalls(appState.grid, appState.start, appState.end);
		} else {
			await recursiveDivision(
				appState.grid,
				appState.start,
				appState.end,
				() => appState.speed,
				appState.token
			);
		}

		if (!appState.token.cancelled) {
			appState.status = 'idle';
		}
	}

	// ─── Helpers ────────────────────────────────────────────────────────────────

	type DrawMode = typeof appState.drawMode;
	const modeStyle = (mode: DrawMode) =>
		appState.drawMode === mode
			? 'bg-white text-gray-900 font-semibold shadow-inner'
			: 'text-gray-300 hover:text-white hover:bg-gray-700';

	const busy = $derived(appState.status === 'running');
</script>

<header
	class="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 bg-gray-900 border-b border-gray-700 text-sm select-none"
>
	<!-- Title -->
	<span class="text-white font-bold text-base tracking-wide shrink-0">Pathfinder</span>

	<!-- Algorithm picker + description -->
	<div class="flex flex-col gap-0.5">
		<div class="flex items-center gap-2">
			<label class="text-gray-400 shrink-0" for="algo-select">Algorithm</label>
			<select
				id="algo-select"
				bind:value={appState.algorithm}
				disabled={busy}
				class="bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 disabled:opacity-50 text-sm"
			>
				{#each Object.entries(ALGO_INFO) as [key, { label }]}
					<option value={key}>{label}</option>
				{/each}
			</select>
		</div>
		<span class="text-gray-500 text-xs pl-1">{ALGO_INFO[appState.algorithm].note}</span>
	</div>

	<!-- Speed slider -->
	<div class="flex items-center gap-2">
		<label class="text-gray-400 shrink-0" for="speed-range">
			Delay <span class="text-white font-mono w-8 inline-block">{appState.speed}ms</span>
		</label>
		<input
			id="speed-range"
			type="range"
			min="5"
			max="200"
			step="5"
			bind:value={appState.speed}
			class="w-28 accent-indigo-500"
		/>
	</div>

	<!-- Draw mode pills -->
	<div class="flex items-center gap-1.5">
		<span class="text-gray-400">Draw</span>
		<div class="flex items-center gap-1 bg-gray-800 rounded-lg p-1 border border-gray-700">
			{#each (['wall', 'start', 'end'] as DrawMode[]) as mode}
				<button
					onclick={() => (appState.drawMode = mode)}
					class="px-2.5 py-0.5 rounded-md transition-colors capitalize text-xs {modeStyle(mode)}"
				>
					{mode}
				</button>
			{/each}
		</div>
	</div>

	<!-- Maze generators -->
	<div class="flex items-center gap-1.5">
		<span class="text-gray-400 text-xs">Maze</span>
		<button
			onclick={() => generateMaze('random')}
			disabled={busy}
			class="px-2.5 py-1 rounded bg-teal-700 hover:bg-teal-600 text-white text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
		>
			Random
		</button>
		<button
			onclick={() => generateMaze('recursive')}
			disabled={busy}
			class="px-2.5 py-1 rounded bg-teal-700 hover:bg-teal-600 text-white text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
		>
			Recursive Division
		</button>
	</div>

	<!-- Primary actions -->
	<div class="flex items-center gap-2 ml-auto">
		<button
			onclick={visualize}
			disabled={busy}
			class="px-4 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
		>
			{busy ? 'Running…' : 'Visualize!'}
		</button>

		<button
			onclick={() => appState.clearPath()}
			disabled={busy}
			class="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
			title="Clear visited/path overlay, keep walls"
		>
			Clear Path
		</button>

		<button
			onclick={() => appState.reset()}
			class="px-3 py-1.5 rounded bg-rose-700 hover:bg-rose-600 text-white text-sm transition-colors"
			title="Reset entire grid"
		>
			Reset Grid
		</button>
	</div>

	<!-- Status badge -->
	<span
		class="shrink-0 text-xs px-2 py-1 rounded-full font-mono"
		class:bg-emerald-900={appState.status === 'finished'}
		class:text-emerald-300={appState.status === 'finished'}
		class:bg-indigo-900={appState.status === 'running'}
		class:text-indigo-300={appState.status === 'running'}
		class:bg-gray-800={appState.status === 'idle'}
		class:text-gray-400={appState.status === 'idle'}
	>
		{appState.status}
	</span>
</header>
