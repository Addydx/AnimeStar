<script>
	import { onMount } from 'svelte';
	import { STAR_SPOTS, connectStars, sharedGenres, shortTitle } from '#lib/constellation.js';

	/**
	 * @typedef {{ mal_id: number, title: string, image: string, color?: string | null, genres?: string[] }} Star
	 * @type {{ stars: Star[], ownIds?: number[], label: string }}
	 */
	let { stars, ownIds = [], label } = $props();

	const shown = $derived(stars.slice(0, STAR_SPOTS.length));
	const own = $derived(new Set(ownIds));

	/** @type {HTMLDivElement} */
	let field;
	/** @type {[number, number][]} */
	let edges = $state([]);
	let active = $state(-1);
	let dragging = $state(-1);

	/** @param {number} index */
	function hint(index) {
		const star = shown[index];
		const linked = edges.filter((edge) => edge.includes(index));
		const genres = new Set(
			linked.flatMap(([a, b]) => sharedGenres(star, shown[a === index ? b : a]))
		);
		return [...(genres.size ? genres : (star.genres ?? []))].slice(0, 2).join(' y ');
	}

	onMount(() => {
		const still = window.matchMedia('(prefers-reduced-motion: reduce)');
		/** @type {{ el: HTMLElement, x: number, y: number, dx: number, dy: number, vx: number, vy: number }[]} */
		let bodies = [];
		let pointer = { x: -9999, y: -9999 };
		let grab = { x: 0, y: 0, startX: 0, startY: 0, moved: false };
		let frame = 0;
		let visible = true;
		let last = 0;

		function measure() {
			const items = /** @type {HTMLElement[]} */ ([...field.querySelectorAll('.star')]);
			bodies = items
				.filter((el) => el.offsetParent)
				.map((el) => ({ el, x: el.offsetLeft, y: el.offsetTop, dx: 0, dy: 0, vx: 0, vy: 0 }));
			edges = connectStars(shown.slice(0, bodies.length), bodies);
			requestAnimationFrame(place);
		}

		function place() {
			for (const body of bodies) {
				body.el.style.translate = `${body.dx.toFixed(2)}px ${body.dy.toFixed(2)}px`;
			}
			field.querySelectorAll('line').forEach((line, index) => {
				const [a, b] = edges[index] ?? [];
				if (!bodies[a] || !bodies[b]) return;
				line.setAttribute('x1', String(bodies[a].x + bodies[a].dx));
				line.setAttribute('y1', String(bodies[a].y + bodies[a].dy));
				line.setAttribute('x2', String(bodies[b].x + bodies[b].dx));
				line.setAttribute('y2', String(bodies[b].y + bodies[b].dy));
			});
		}

		/** @param {number} now */
		function loop(now) {
			frame = requestAnimationFrame(loop);
			const dt = Math.min((now - last) / 1000, 0.033);
			last = now;
			const t = now / 1000;
			bodies.forEach((body, index) => {
				if (index === dragging) {
					body.vx = body.vy = 0;
					body.dx = pointer.x - grab.x - body.x;
					body.dy = pointer.y - grab.y - body.y;
					return;
				}
				let tx = Math.sin(t * 0.32 + index * 1.9) * 6;
				let ty = Math.cos(t * 0.27 + index * 2.6) * 7;
				// Las estrellas se asoman hacia el puntero, salvo la que ya está debajo.
				const px = pointer.x - body.x;
				const py = pointer.y - body.y;
				const distance = Math.hypot(px, py);
				if (index !== active && distance < 260) {
					const pull = (1 - distance / 260) * 16;
					tx += (px / (distance || 1)) * pull;
					ty += (py / (distance || 1)) * pull;
				}
				body.vx += ((tx - body.dx) * 70 - body.vx * 13) * dt;
				body.vy += ((ty - body.dy) * 70 - body.vy * 13) * dt;
				body.dx += body.vx * dt;
				body.dy += body.vy * dt;
			});
			place();
		}

		function sync() {
			cancelAnimationFrame(frame);
			if (visible && !still.matches && !document.hidden) {
				last = performance.now();
				frame = requestAnimationFrame(loop);
			} else place();
		}

		/** @param {PointerEvent} event */
		function locate(event) {
			const box = field.getBoundingClientRect();
			return { x: event.clientX - box.left, y: event.clientY - box.top };
		}

		/** @param {PointerEvent} event */
		function move(event) {
			if (event.pointerType !== 'mouse') return;
			pointer = locate(event);
			if (grab.startX && !grab.moved) {
				const far = Math.hypot(event.clientX - grab.startX, event.clientY - grab.startY) > 6;
				if (far) {
					grab.moved = true;
					dragging = active;
				}
			}
		}

		/** @param {PointerEvent} event */
		function down(event) {
			// En pantallas táctiles el dedo sirve para bajar la página, no para arrastrar.
			if (event.pointerType !== 'mouse' || event.button !== 0 || still.matches) return;
			const index = bodies.findIndex((body) =>
				body.el.contains(/** @type {Node} */ (event.target))
			);
			if (index < 0) return;
			const at = locate(event);
			const body = bodies[index];
			active = index;
			grab = {
				x: at.x - body.x - body.dx,
				y: at.y - body.y - body.dy,
				startX: event.clientX,
				startY: event.clientY,
				moved: false
			};
		}

		function up() {
			dragging = -1;
			grab.startX = 0;
		}

		/** Soltar una estrella no debe abrir su página. @param {MouseEvent} event */
		function click(event) {
			if (!grab.moved) return;
			event.preventDefault();
			event.stopPropagation();
			grab.moved = false;
		}

		function leave() {
			if (dragging < 0) pointer = { x: -9999, y: -9999 };
		}

		const sizes = new ResizeObserver(measure);
		const view = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			sync();
		});
		sizes.observe(field);
		view.observe(field);
		field.addEventListener('pointerdown', down);
		field.addEventListener('pointerleave', leave);
		field.addEventListener('click', click, true);
		window.addEventListener('pointermove', move, { passive: true });
		window.addEventListener('pointerup', up);
		window.addEventListener('pointercancel', up);
		still.addEventListener('change', sync);
		document.addEventListener('visibilitychange', sync);

		return () => {
			cancelAnimationFrame(frame);
			sizes.disconnect();
			view.disconnect();
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', up);
			window.removeEventListener('pointercancel', up);
			still.removeEventListener('change', sync);
			document.removeEventListener('visibilitychange', sync);
		};
	});
</script>

<div class="field" class:dragging={dragging >= 0} bind:this={field}>
	<svg aria-hidden="true">
		{#each edges as [a, b], index (`${a}-${b}`)}
			<line
				pathLength="1"
				class:own={own.has(shown[a]?.mal_id) && own.has(shown[b]?.mal_id)}
				class:lit={active === a || active === b}
				style="--order: {index}"
			/>
		{/each}
	</svg>
	<ul aria-label={label}>
		{#each shown as star, index (star.mal_id)}
			{@const spot = STAR_SPOTS[index]}
			<li
				class="star"
				class:own={own.has(star.mal_id)}
				class:only-wide={!spot.msize}
				style="--x:{spot.x}%;--y:{spot.y}%;--wsize:{spot.size}px;--mx:{spot.mx ??
					0}%;--my:{spot.my ?? 0}%;--msize:{spot.msize ?? 0}px;--glow:{star.color ?? '#8fa2ff'}"
			>
				<a
					href="/anime/{star.mal_id}"
					draggable="false"
					onpointerenter={() => (active = index)}
					onpointerleave={() => dragging < 0 && (active = -1)}
					onfocus={() => (active = index)}
					onblur={() => (active = -1)}
				>
					<img src={star.image} alt="" draggable="false" />
					<span class="name" title={star.title}>{shortTitle(star.title)}</span>
					<span class="why" class:show={active === index}>{hint(index)}</span>
				</a>
			</li>
		{/each}
	</ul>
</div>

<style>
	.field {
		position: relative;
		width: 100%;
		height: 600px;
	}

	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	line {
		stroke: var(--line);
		stroke-width: 2;
		stroke-dasharray: 1;
		opacity: 0.75;
		animation: draw 0.9s calc(0.25s + var(--order) * 0.12s) ease-out backwards;
		transition:
			stroke 0.25s,
			opacity 0.25s,
			stroke-width 0.25s;
	}

	line.own,
	line.lit {
		stroke: var(--line-strong);
		stroke-width: 2.6;
		opacity: 1;
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.star {
		--size: var(--wsize);
		position: absolute;
		left: var(--x);
		top: var(--y);
		width: 0;
		height: 0;
	}

	a {
		position: absolute;
		left: calc(var(--size) / -2);
		top: calc(var(--size) / -2);
		width: var(--size);
		display: flex;
		flex-direction: column;
		align-items: center;
		color: var(--parchment);
		text-decoration: none;
		cursor: grab;
		-webkit-user-select: none;
		user-select: none;
	}

	.dragging,
	.dragging a {
		cursor: grabbing;
	}

	img {
		width: var(--size);
		height: var(--size);
		box-sizing: border-box;
		border: 3px solid #fff;
		border-radius: 50%;
		object-fit: cover;
		object-position: 50% 22%;
		background: var(--ink-800);
		box-shadow: 0 0 46px color-mix(in srgb, var(--glow) 75%, transparent);
		transition: scale 0.3s cubic-bezier(0.2, 0.9, 0.3, 1.2);
	}

	:global([data-theme='light']) .star img {
		border-width: 5px;
		box-shadow: 0 12px 28px color-mix(in srgb, var(--glow) 60%, transparent);
	}

	.star.own img {
		border-color: var(--line-strong);
	}

	a:hover img,
	a:focus-visible img {
		scale: 1.08;
	}

	a:active img {
		scale: 1.03;
	}

	a:focus-visible {
		outline: none;
	}

	a:focus-visible img {
		outline: 3px solid var(--line-strong);
		outline-offset: 3px;
	}

	.name {
		width: max-content;
		max-width: 150px;
		margin-top: 11px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.86rem;
		font-weight: 700;
	}

	.why {
		position: absolute;
		top: 100%;
		width: max-content;
		font-size: 0.8rem;
		color: var(--parchment-dim);
		opacity: 0;
		transition: opacity 0.2s;
	}

	.why.show {
		opacity: 1;
	}

	@media (max-width: 1100px) {
		.field {
			height: 500px;
		}

		.star {
			left: var(--mx);
			top: var(--my);
			--size: var(--msize);
		}

		.only-wide {
			display: none;
		}

		.name {
			max-width: 108px;
			font-size: 0.8rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		line {
			animation: none;
		}

		img {
			transition: none;
		}
	}
</style>
