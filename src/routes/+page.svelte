<script lang="ts">
	import '../app.css';
	import ControlPanel from '../components/ControlPanel.svelte';
	import GridCanvas from '../components/GridCanvas.svelte';
</script>

<svelte:head>
	<title>Pathfinder</title>
</svelte:head>

<div class="min-h-screen flex flex-col bg-gray-950">
	<ControlPanel />

	<!-- Canvas area — centred, scrollable on small screens -->
	<main class="flex-1 flex items-start justify-center p-6 overflow-auto">
		<div class="flex flex-col items-center gap-4">
			<GridCanvas />

			<!-- Legend -->
			<div class="flex flex-wrap justify-center gap-4 text-xs text-gray-400">
				{#each [
					['#10b981', 'Start'],
					['#ef4444', 'End'],
					['#111827', 'Wall'],
					['#93c5fd', 'Visited'],
					['#fbbf24', 'Shortest Path'],
					['#f9fafb', 'Unvisited']
				] as [color, label]}
					<span class="flex items-center gap-1.5">
						<span
							class="inline-block w-3 h-3 rounded-sm border border-gray-600"
							style="background:{color}"
						></span>
						{label}
					</span>
				{/each}
			</div>

			<!-- Instructions -->
			<p class="text-gray-600 text-xs">
				Click or drag to draw walls · Switch mode to reposition Start / End
			</p>
		</div>
	</main>
</div>
