/**
 * Pauses execution for `ms` milliseconds.
 * Algorithms `await` this inside their loops so Svelte can flush reactive
 * effects and the canvas renderer can draw the current state before the next step.
 */
export const sleep = (ms: number): Promise<void> =>
	new Promise((resolve) => setTimeout(resolve, ms));
