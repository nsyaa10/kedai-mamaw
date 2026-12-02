<script>
	import { formatRupiah, cart } from "#lib/stores/cart.js";
	import {
		openImageModal,
		openOrderModal,
		showToast,
	} from "#lib/stores/ui.js";
	import { pressSpring, cardScrollReveal } from "#lib/utils/motion.js";
	import AppIcon from "#lib/components/AppIcon.svelte";
	import DishSteamOverlay from "#lib/components/DishSteamOverlay.svelte";

	let { item } = $props();

	function handleImageClick() {
		openImageModal(item.image, item.name);
	}

	function handleOrderClick() {
		openOrderModal(item);
	}

	function handleQuickAdd() {
		cart.addItem(item, 1, "");
		showToast(`${item.name} masuk ke keranjang`, "success");
	}
</script>

<article class="menu-card" use:cardScrollReveal>
	<!-- Image Showcase Container -->
	<div class="image-stage">
		<button
			type="button"
			class="image-trigger"
			onclick={handleImageClick}
			aria-label="Perbesar foto {item.name}"
			title="Klik untuk memperbesar foto makanan"
		>
			<img
				src={item.image}
				alt={item.name}
				class="menu-image"
				loading="lazy"
				decoding="async"
			/>
			<DishSteamOverlay category={item.category} id={item.id} size="card" />
			<div class="menu-glaze-sheen" aria-hidden="true"></div>
			<div class="image-hover-overlay">
				<span class="zoom-pill">
					<AppIcon name="zoom-in" />
					<span>Lihat Foto</span>
				</span>
			</div>
		</button>

		<!-- Top Status Badges -->
		<div class="badge-row">
			{#if item.badge}
				<span class="status-badge {item.badgeType || 'warning'}">
					<AppIcon name="flame" />
					<span>{item.badge}</span>
				</span>
			{/if}
		</div>

		<!-- Bottom Spice Level Pill -->
		{#if item.spicyLevel}
			<div class="spice-pill">
				<AppIcon name="pepper" />
				<span>{item.spicyLevel}</span>
			</div>
		{/if}
	</div>

	<!-- Card Content Details -->
	<div class="card-body">
		<div class="title-price-block">
			<h3 class="item-name" title={item.name}>{item.name}</h3>
			<div class="price-tag">
				<span class="price-val">{formatRupiah(item.price)}</span>
			</div>
		</div>

		<p class="item-desc">{item.desc}</p>

		<!-- Card Actions -->
		<div class="card-actions">
			<button
				type="button"
				class="btn-order-wa"
				onclick={handleOrderClick}
				title="Pesan {item.name} via WhatsApp"
				use:pressSpring
			>
				<AppIcon name="brand-whatsapp" />
				<span>Pesan</span>
			</button>

			<button
				type="button"
				class="btn-add-cart"
				onclick={handleQuickAdd}
				title="Tambah {item.name} ke Keranjang"
				aria-label="Tambah {item.name} ke keranjang"
				use:pressSpring
			>
				<AppIcon name="shopping-cart-plus" />
			</button>
		</div>
	</div>
</article>

<style>
	.menu-card {
		background: #ffffff;
		border-radius: var(--radius-lg);
		border: 1px solid var(--color-brand-border);
		box-shadow: var(--shadow-sm);
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow: hidden;
		transition:
			transform var(--transition-normal),
			box-shadow var(--transition-normal),
			border-color var(--transition-fast);
		position: relative;
	}

	.menu-card:hover {
		transform: translateY(-6px);
		border-color: rgba(245, 158, 11, 0.45);
		box-shadow:
			var(--shadow-lg),
			0 10px 25px rgba(217, 35, 46, 0.08);
	}

	/* Image Stage */
	.image-stage {
		position: relative;
		aspect-ratio: 4 / 3;
		width: 100%;
		overflow: hidden;
		background: radial-gradient(
			circle at center,
			#fffbeb 0%,
			#fef3c7 60%,
			#fde68a 100%
		);
	}

	.image-trigger {
		width: 100%;
		height: 100%;
		border: none;
		background: none;
		padding: 0;
		cursor: pointer;
		position: relative;
		display: block;
		text-align: left;
	}

	.menu-image {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center 45%;
		transition: transform 0.55s cubic-bezier(0.165, 0.84, 0.44, 1);
		animation: cardDishBreathe 8s ease-in-out infinite;
		display: block;
	}

	.menu-card:hover .menu-image {
		animation: none;
		transform: scale(1.08);
	}

	.menu-glaze-sheen {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			115deg,
			transparent 25%,
			rgba(255, 253, 249, 0.28) 48%,
			transparent 70%
		);
		transform: translateX(-120%);
		transition: transform 0.75s cubic-bezier(0.165, 0.84, 0.44, 1);
		pointer-events: none;
	}

	.menu-card:hover .menu-glaze-sheen {
		transform: translateX(120%);
	}

	.image-hover-overlay {
		position: absolute;
		inset: 0;
		background: rgba(26, 22, 21, 0.35);
		backdrop-filter: blur(2px);
		display: flex;
		align-items: center;
		justify-content: center;
		opacity: 0;
		transition: opacity var(--transition-fast);
	}

	.menu-card:hover .image-hover-overlay {
		opacity: 1;
	}

	.zoom-pill {
		background: rgba(255, 255, 255, 0.95);
		color: var(--color-brand-red);
		font-size: 0.78rem;
		font-weight: 750;
		padding: 0.45rem 0.9rem;
		border-radius: var(--radius-full);
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
		transform: translateY(6px);
		transition: transform var(--transition-fast);
	}

	.menu-card:hover .zoom-pill {
		transform: translateY(0);
	}

	/* Badges */
	.badge-row {
		position: absolute;
		top: 12px;
		right: 12px;
		z-index: 2;
		pointer-events: none;
	}

	.status-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.35rem 0.75rem;
		border-radius: var(--radius-full);
		font-size: 0.72rem;
		font-weight: 800;
		letter-spacing: 0.2px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
	}

	.status-badge.warning {
		background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
		color: #ffffff;
	}

	.status-badge.danger {
		background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
		color: #ffffff;
	}

	.status-badge.primary {
		background: linear-gradient(135deg, #991b1b 0%, #7f1d1d 100%);
		color: #ffffff;
	}

	.status-badge.success {
		background: linear-gradient(135deg, #10b981 0%, #059669 100%);
		color: #ffffff;
	}

	.status-badge.info {
		background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
		color: #ffffff;
	}

	.spice-pill {
		position: absolute;
		bottom: 12px;
		left: 12px;
		z-index: 2;
		background: rgba(26, 22, 21, 0.78);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		border: 1px solid rgba(255, 255, 255, 0.15);
		color: #fef3c7;
		font-size: 0.72rem;
		font-weight: 700;
		padding: 0.25rem 0.7rem;
		border-radius: var(--radius-full);
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
	}

	.spice-pill :global(.app-icon) {
		color: #f87171;
		font-size: 0.75rem;
	}

	/* Card Body */
	.card-body {
		padding: 1.25rem;
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		background: #ffffff;
	}

	.title-price-block {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 0.6rem;
	}

	.item-name {
		font-family: var(--font-display);
		font-size: 1.15rem;
		font-weight: 800;
		color: var(--color-brand-dark);
		line-height: 1.3;
		margin: 0;
	}

	.price-tag {
		background: var(--color-brand-red-subtle);
		padding: 0.25rem 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid rgba(217, 35, 46, 0.15);
		flex-shrink: 0;
	}

	.price-val {
		font-family: var(--font-display);
		font-size: 1.05rem;
		font-weight: 850;
		color: var(--color-brand-red);
		white-space: nowrap;
	}

	.item-desc {
		font-size: 0.86rem;
		color: var(--color-brand-muted);
		line-height: 1.55;
		margin-bottom: 1.25rem;
		flex-grow: 1;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	/* Actions */
	.card-actions {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin-top: auto;
	}

	.btn-order-wa {
		flex: 1;
		background: #15803d;
		color: white;
		border: none;
		padding: 0.65rem 1rem;
		border-radius: var(--radius-sm);
		font-weight: 750;
		font-size: 0.9rem;
		font-family: inherit;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		cursor: pointer;
		box-shadow: var(--shadow-xs);
		transition: background-color var(--transition-fast), transform var(--transition-fast);
	}

	.btn-order-wa:hover {
		background: #166534;
		transform: translateY(-1px);
	}

	.btn-add-cart {
		width: 44px;
		height: 44px;
		border-radius: var(--radius-sm);
		background: #faf6f0;
		color: var(--color-brand-espresso);
		border: 1px solid var(--color-brand-border);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 1.05rem;
		cursor: pointer;
		transition: all var(--transition-fast);
		flex-shrink: 0;
	}

	.btn-add-cart:hover {
		background: var(--color-brand-red);
		color: #ffffff;
		border-color: var(--color-brand-red);
	}

	@media (max-width: 480px) {
		.menu-card {
			width: 100%;
			box-sizing: border-box;
		}
		.image-stage {
			aspect-ratio: 16 / 11;
		}
		.card-body {
			padding: 1.1rem;
		}
		.item-name {
			font-size: 1.1rem;
		}
		.price-val {
			font-size: 1.05rem;
		}
		.item-desc {
			font-size: 0.88rem;
			line-height: 1.5;
			margin-bottom: 1rem;
		}
		.btn-order-wa {
			height: 44px;
			font-size: 0.92rem;
		}
		.btn-add-cart {
			width: 44px;
			height: 44px;
			font-size: 1.1rem;
		}
	}

	@keyframes cardDishBreathe {
		0%, 100% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.024);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.menu-image {
			animation: none;
		}
	}
</style>
