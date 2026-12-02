<script>
	let {
		category = 'mie',
		id = '',
		size = 'card'
	} = $props();

	let uid = $derived(`${size}-${id || category || 'dish'}`.replace(/[^a-zA-Z0-9_-]/g, ''));

	// Tailor vapor intensity & warmth to each dish type so motion feels natural to the food
	let dishMood = $derived.by(() => {
		if (category === 'udang') return 'crispy';
		if (id === 'wonton-soup' || id === 'mie-ramen' || category === 'bakso') return 'steamy';
		return 'aromatic';
	});
</script>

<div class="dish-atmosphere size-{size} mood-{dishMood}" aria-hidden="true">
	<!-- Warm volumetric vapor glow emerging naturally from center-top of the food -->
	<div class="vapor-base-mist"></div>

	<!-- Tapered feathered SVG steam plumes (both ends fade to 0 opacity so no hard vector edges) -->
	<svg class="plume plume-a" viewBox="0 0 120 180" fill="none">
		<defs>
			<linearGradient id="vaporA-{uid}" x1="0" y1="1" x2="0" y2="0">
				<stop offset="0%" stop-color="#FFFDF9" stop-opacity="0" />
				<stop offset="28%" stop-color="#FFF8EC" stop-opacity="0.82" />
				<stop offset="68%" stop-color="#FFFDF9" stop-opacity="0.52" />
				<stop offset="100%" stop-color="#FFFDF9" stop-opacity="0" />
			</linearGradient>
		</defs>
		<path
			d="M58 172 C24 134, 92 98, 48 54 C24 30, 56 12, 66 2"
			stroke="url(#vaporA-{uid})"
			stroke-width="24"
			stroke-linecap="round"
		/>
		<path
			d="M58 170 C28 134, 86 98, 48 56 C28 32, 56 14, 64 4"
			stroke="url(#vaporA-{uid})"
			stroke-width="10"
			stroke-linecap="round"
		/>
	</svg>

	<svg class="plume plume-b" viewBox="0 0 120 180" fill="none">
		<defs>
			<linearGradient id="vaporB-{uid}" x1="0" y1="1" x2="0" y2="0">
				<stop offset="0%" stop-color="#FFFDF9" stop-opacity="0" />
				<stop offset="25%" stop-color="#FFF7E6" stop-opacity="0.78" />
				<stop offset="65%" stop-color="#FFFDF9" stop-opacity="0.46" />
				<stop offset="100%" stop-color="#FFFDF9" stop-opacity="0" />
			</linearGradient>
		</defs>
		<path
			d="M60 174 C94 130, 24 92, 68 48 C90 26, 58 10, 48 2"
			stroke="url(#vaporB-{uid})"
			stroke-width="26"
			stroke-linecap="round"
		/>
		<path
			d="M60 170 C90 130, 28 94, 68 50 C86 28, 58 12, 50 4"
			stroke="url(#vaporB-{uid})"
			stroke-width="11"
			stroke-linecap="round"
		/>
	</svg>

	<svg class="plume plume-c" viewBox="0 0 120 180" fill="none">
		<defs>
			<linearGradient id="vaporC-{uid}" x1="0" y1="1" x2="0" y2="0">
				<stop offset="0%" stop-color="#FFFDF9" stop-opacity="0" />
				<stop offset="30%" stop-color="#FFF8EC" stop-opacity="0.74" />
				<stop offset="72%" stop-color="#FFFDF9" stop-opacity="0.42" />
				<stop offset="100%" stop-color="#FFFDF9" stop-opacity="0" />
			</linearGradient>
		</defs>
		<path
			d="M62 172 C32 138, 86 102, 56 62 C38 38, 60 16, 68 4"
			stroke="url(#vaporC-{uid})"
			stroke-width="22"
			stroke-linecap="round"
		/>
	</svg>

	{#if dishMood !== 'crispy'}
		<svg class="plume plume-d" viewBox="0 0 120 180" fill="none">
			<defs>
				<linearGradient id="vaporD-{uid}" x1="0" y1="1" x2="0" y2="0">
					<stop offset="0%" stop-color="#FFFDF9" stop-opacity="0" />
					<stop offset="28%" stop-color="#FFF7E6" stop-opacity="0.7" />
					<stop offset="70%" stop-color="#FFFDF9" stop-opacity="0.38" />
					<stop offset="100%" stop-color="#FFFDF9" stop-opacity="0" />
				</linearGradient>
			</defs>
			<path
				d="M54 172 C84 134, 30 96, 64 56 C82 34, 56 16, 48 4"
				stroke="url(#vaporD-{uid})"
				stroke-width="20"
				stroke-linecap="round"
			/>
		</svg>
	{/if}

	<!-- Subtle natural oil / broth warmth highlight shimmer -->
	<div class="warm-surface-shimmer"></div>
</div>

<style>
	.dish-atmosphere {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 2;
		overflow: hidden;
		--vapor-opacity: 0.78;
		--vapor-speed: 4.8s;
	}

	.dish-atmosphere.mood-steamy {
		--vapor-opacity: 0.92;
		--vapor-speed: 4.3s;
	}

	.dish-atmosphere.mood-aromatic {
		--vapor-opacity: 0.78;
		--vapor-speed: 4.9s;
	}

	.dish-atmosphere.mood-crispy {
		--vapor-opacity: 0.45;
		--vapor-speed: 4.1s;
	}

	.dish-atmosphere.size-card {
		--vapor-opacity: 0.65;
	}

	.dish-atmosphere.size-card.mood-steamy {
		--vapor-opacity: 0.78;
	}

	.dish-atmosphere.size-card.mood-crispy {
		--vapor-opacity: 0.36;
	}

	/* Soft radial mist rising from inside the food bowl/box */
	.vapor-base-mist {
		position: absolute;
		left: 12%;
		right: 12%;
		bottom: 18%;
		height: 62%;
		background: radial-gradient(
			ellipse at 50% 75%,
			rgba(255, 249, 238, 0.28) 0%,
			rgba(255, 245, 228, 0.14) 48%,
			transparent 78%
		);
		mix-blend-mode: screen;
		filter: blur(12px);
		animation: mistPulse calc(var(--vapor-speed) * 1.15) ease-in-out infinite;
	}

	.plume {
		position: absolute;
		bottom: 16%;
		width: 44%;
		height: 76%;
		mix-blend-mode: screen;
		filter: blur(5.5px);
		opacity: 0;
		mask-image: linear-gradient(to top, transparent 0%, #000 22%, #000 76%, transparent 100%);
		-webkit-mask-image: linear-gradient(to top, transparent 0%, #000 22%, #000 76%, transparent 100%);
		animation: organicVaporRise var(--vapor-speed) ease-in-out infinite;
	}

	.dish-atmosphere.size-card .plume {
		bottom: 10%;
		width: 46%;
		height: 78%;
		filter: blur(5px);
	}

	.plume-a {
		left: 8%;
		animation-delay: -0.4s;
	}

	.plume-b {
		left: 28%;
		width: 48%;
		height: 82%;
		animation-duration: calc(var(--vapor-speed) * 1.08);
		animation-delay: -1.7s;
	}

	.plume-c {
		left: 46%;
		animation-duration: calc(var(--vapor-speed) * 0.94);
		animation-delay: -2.8s;
	}

	.plume-d {
		left: 20%;
		width: 42%;
		animation-duration: calc(var(--vapor-speed) * 1.14);
		animation-delay: -3.5s;
	}

	.warm-surface-shimmer {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			115deg,
			transparent 28%,
			rgba(255, 248, 232, 0.16) 49%,
			transparent 70%
		);
		mix-blend-mode: soft-light;
		transform: translateX(-125%);
		animation: dishOilGlisten 6.8s ease-in-out infinite;
	}

	@keyframes organicVaporRise {
		0% {
			opacity: 0;
			transform: translateY(16%) translateX(-3%) scale(0.84);
		}
		24% {
			opacity: var(--vapor-opacity);
		}
		64% {
			opacity: calc(var(--vapor-opacity) * 0.72);
			transform: translateY(-18%) translateX(5%) scale(1.1);
		}
		100% {
			opacity: 0;
			transform: translateY(-42%) translateX(-4%) scale(1.26);
		}
	}

	@keyframes mistPulse {
		0%, 100% {
			opacity: calc(var(--vapor-opacity) * 0.65);
			transform: translateY(4px) scale(0.96);
		}
		50% {
			opacity: var(--vapor-opacity);
			transform: translateY(-8px) scale(1.05);
		}
	}

	@keyframes dishOilGlisten {
		0%, 58% {
			transform: translateX(-125%);
		}
		86%, 100% {
			transform: translateX(125%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.vapor-base-mist,
		.plume,
		.warm-surface-shimmer {
			animation: none;
			opacity: 0;
		}
	}
</style>
