<script>
	import { onMount } from 'svelte';

	/** @type {HTMLCanvasElement} */
	let canvas;

	// De noche titilan estrellas y a veces cae una; de día flotan pétalos.
	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const still = window.matchMedia('(prefers-reduced-motion: reduce)');
		const root = document.documentElement;
		let width = 0;
		let height = 0;
		let frame = 0;
		let visible = true;
		let last = 0;

		const stars = Array.from({ length: 170 }, () => ({
			x: Math.random(),
			y: Math.random(),
			r: 0.4 + Math.random() * 1.2,
			phase: Math.random() * 6.28,
			speed: 0.3 + Math.random() * 0.9
		}));
		const petals = Array.from({ length: 16 }, () => ({
			x: Math.random(),
			y: Math.random(),
			size: 5 + Math.random() * 7,
			phase: Math.random() * 6.28,
			fall: 0.012 + Math.random() * 0.014
		}));

		function resize() {
			const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
			width = canvas.clientWidth;
			height = canvas.clientHeight;
			canvas.width = width * ratio;
			canvas.height = height * ratio;
			ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
			draw(last);
		}

		/** @param {number} t segundos */
		function night(t) {
			ctx.fillStyle = '#fff';
			for (const star of stars) {
				ctx.globalAlpha = 0.45 + 0.4 * Math.sin(star.phase + t * star.speed);
				ctx.beginPath();
				ctx.arc(star.x * width, star.y * height, star.r, 0, 6.28);
				ctx.fill();
			}
			// Una estrella fugaz cada 14 segundos.
			const p = ((t + 8) % 14) / 0.9;
			if (p < 1) {
				const turn = Math.floor((t + 8) / 14);
				const x = width * (0.1 + ((turn * 0.37) % 0.6)) + p * 260;
				const y = height * (0.06 + ((turn * 0.23) % 0.25)) + p * 110;
				const tail = ctx.createLinearGradient(x - 90, y - 38, x, y);
				tail.addColorStop(0, 'rgb(255 255 255 / 0)');
				tail.addColorStop(1, '#fff');
				ctx.globalAlpha = Math.sin(p * Math.PI);
				ctx.strokeStyle = tail;
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				ctx.moveTo(x - 90, y - 38);
				ctx.lineTo(x, y);
				ctx.stroke();
			}
		}

		/** @param {number} t segundos */
		function day(t) {
			for (const petal of petals) {
				const y = ((petal.y + t * petal.fall) % 1.1) * height - 20;
				const x = ((petal.x + t * 0.006) % 1.1) * width + Math.sin(t * 0.5 + petal.phase) * 26 - 30;
				ctx.save();
				ctx.translate(x, y);
				ctx.rotate(t * 0.25 + petal.phase);
				ctx.scale(1, 0.55 + 0.35 * Math.sin(t * 0.7 + petal.phase));
				ctx.globalAlpha = 0.6;
				ctx.fillStyle = '#ffb3cd';
				ctx.beginPath();
				ctx.moveTo(0, -petal.size);
				ctx.quadraticCurveTo(petal.size, -petal.size * 0.2, 0, petal.size);
				ctx.quadraticCurveTo(-petal.size, -petal.size * 0.2, 0, -petal.size);
				ctx.fill();
				ctx.restore();
			}
		}

		function draw(t) {
			ctx.clearRect(0, 0, width, height);
			ctx.globalAlpha = 1;
			if (root.dataset.theme === 'light') day(t);
			else night(t);
			ctx.globalAlpha = 1;
		}

		function loop(now) {
			frame = requestAnimationFrame(loop);
			const t = now / 1000;
			if (t - last < 1 / 31) return;
			last = t;
			draw(t);
		}

		function sync() {
			cancelAnimationFrame(frame);
			frame = 0;
			if (visible && !still.matches && !document.hidden) frame = requestAnimationFrame(loop);
			else draw(last);
		}

		const sizes = new ResizeObserver(resize);
		const view = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			sync();
		});
		const theme = new MutationObserver(() => draw(last));
		sizes.observe(canvas);
		view.observe(canvas);
		theme.observe(root, { attributeFilter: ['data-theme'] });
		still.addEventListener('change', sync);
		document.addEventListener('visibilitychange', sync);

		return () => {
			cancelAnimationFrame(frame);
			sizes.disconnect();
			view.disconnect();
			theme.disconnect();
			still.removeEventListener('change', sync);
			document.removeEventListener('visibilitychange', sync);
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
