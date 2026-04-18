/**
 * Generic binary min-heap used by Dijkstra and A*.
 * The comparator returns a negative number when `a` should be popped before `b`.
 */
export class MinHeap<T> {
	private data: T[] = [];
	private readonly cmp: (a: T, b: T) => number;

	constructor(cmp: (a: T, b: T) => number) {
		this.cmp = cmp;
	}

	get size(): number {
		return this.data.length;
	}

	push(item: T): void {
		this.data.push(item);
		this.siftUp(this.data.length - 1);
	}

	pop(): T | undefined {
		if (this.data.length === 0) return undefined;
		this.swap(0, this.data.length - 1);
		const top = this.data.pop()!;
		if (this.data.length > 0) this.siftDown(0);
		return top;
	}

	private siftUp(i: number): void {
		while (i > 0) {
			const p = (i - 1) >> 1;
			if (this.cmp(this.data[i], this.data[p]) < 0) {
				this.swap(i, p);
				i = p;
			} else {
				break;
			}
		}
	}

	private siftDown(i: number): void {
		const n = this.data.length;
		while (true) {
			let min = i;
			const l = (i << 1) + 1;
			const r = (i << 1) + 2;
			if (l < n && this.cmp(this.data[l], this.data[min]) < 0) min = l;
			if (r < n && this.cmp(this.data[r], this.data[min]) < 0) min = r;
			if (min === i) break;
			this.swap(i, min);
			i = min;
		}
	}

	private swap(i: number, j: number): void {
		[this.data[i], this.data[j]] = [this.data[j], this.data[i]];
	}
}
