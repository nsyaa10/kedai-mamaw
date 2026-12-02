<script>
	import { fade, scale } from "svelte/transition";
	import { cubicOut } from "svelte/easing";
	import { orderModal, closeOrderModal, showToast } from "#lib/stores/ui.js";
	import {
		cart,
		formatRupiah,
		generateSingleItemWhatsAppUrl,
	} from "#lib/stores/cart.js";
	import {
		getTransitionDuration,
		focusOnMount,
		pressSpring,
	} from "#lib/utils/motion.js";
	import AppIcon from "#lib/components/AppIcon.svelte";

	const MAX_QTY = 99;
	const MAX_NOTE_LEN = 120;

	let quantity = $state(1);
	let specialNote = $state("");

	$effect(() => {
		if ($orderModal.isOpen) {
			quantity = 1;
			specialNote = "";
		}
	});

	function handleClose() {
		closeOrderModal();
	}

	function handleOverlayClick(e) {
		if (e.target === e.currentTarget) {
			handleClose();
		}
	}

	function handleKeydown(e) {
		if (e.key === "Escape" && $orderModal.isOpen) {
			handleClose();
		}
	}

	function clampQty() {
		quantity = Math.min(
			MAX_QTY,
			Math.max(1, Math.floor(Number(quantity)) || 1),
		);
	}

	function handleWhatsAppDirect() {
		if (!$orderModal.item) return;
		clampQty();
		const url = generateSingleItemWhatsAppUrl(
			$orderModal.item,
			quantity,
			specialNote,
		);
		window.open(url, "_blank", "noopener,noreferrer");
		handleClose();
	}

	function handleAddToCart() {
		if (!$orderModal.item) return;
		clampQty();
		cart.addItem($orderModal.item, quantity, specialNote);
		showToast(
			`${$orderModal.item.name} (${quantity}x) masuk ke keranjang`,
			"success",
		);
		handleClose();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if $orderModal.isOpen && $orderModal.item}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		class="modal-backdrop"
		onclick={handleOverlayClick}
		role="presentation"
		transition:fade={{ duration: getTransitionDuration(200) }}
	>
		<div
			class="modal-box"
			role="dialog"
			aria-modal="true"
			aria-labelledby="modalItemTitle"
			transition:scale={{
				start: 0.94,
				duration: getTransitionDuration(260),
				easing: cubicOut,
			}}
			use:focusOnMount
		>
			<!-- Close Button -->
			<button
				type="button"
				class="modal-close-btn"
				onclick={handleClose}
				aria-label="Tutup jendela pemesanan"
			>
				<AppIcon name="x" />
			</button>

			<div class="item-header">
				<img
					src={$orderModal.item.image}
					alt={$orderModal.item.name}
					class="item-img"
				/>
				<div class="item-meta">
					<span class="category-tag"
						>{$orderModal.item.category?.toUpperCase() ||
							"MENU"}</span
					>
					<h3 id="modalItemTitle" class="item-title">
						{$orderModal.item.name}
					</h3>
					<div class="price-wrap">
						<span class="item-price"
							>{formatRupiah($orderModal.item.price)}</span
						>
						<span class="item-unit-label">/ porsi</span>
					</div>
				</div>
			</div>

			<div class="modal-body">
				<!-- Quantity Picker -->
				<div class="field-block">
					<label for="orderQty" class="field-label">
						<span>Jumlah Pesanan:</span>
					</label>
					<div class="qty-picker">
						<button
							type="button"
							class="qty-btn"
							onclick={() =>
								(quantity = Math.max(1, quantity - 1))}
							aria-label="Kurangi jumlah"
						>
							<AppIcon name="minus" />
						</button>
						<input
							id="orderQty"
							type="number"
							min="1"
							max={MAX_QTY}
							bind:value={quantity}
							onblur={clampQty}
							class="qty-input"
						/>
						<button
							type="button"
							class="qty-btn"
							onclick={() =>
								(quantity = Math.min(
									MAX_QTY,
									(Number(quantity) || 1) + 1,
								))}
							aria-label="Tambah jumlah"
						>
							<AppIcon name="plus" />
						</button>
					</div>
				</div>

				<!-- Special Note -->
				<div class="field-block">
					<div class="field-label-row">
						<label for="orderNote" class="field-label">
							<span>Catatan Khusus</span>
							<span class="opt-label"
								>(Level Pedas / Request):</span
							>
						</label>
						<span class="note-counter"
							>{specialNote.length}/{MAX_NOTE_LEN}</span
						>
					</div>
					<textarea
						id="orderNote"
						maxlength={MAX_NOTE_LEN}
						bind:value={specialNote}
						rows="3"
						placeholder="Contoh: Level 5, pedas asin, kuah dipisah, atau minta sendok garpu."
						class="text-note"></textarea>
				</div>

				<!-- Live Subtotal Calculation -->
				<div class="subtotal-card">
					<div class="subtotal-left">
						<span class="subtotal-label">Total Sementara:</span>
						<span class="subtotal-detail"
							>({quantity || 1} x {formatRupiah(
								$orderModal.item.price,
							)})</span
						>
					</div>
					<strong class="subtotal-num">
						{formatRupiah($orderModal.item.price * (quantity || 1))}
					</strong>
				</div>
			</div>

			<!-- Action Buttons -->
			<div class="modal-footer">
				<button
					type="button"
					class="btn-whatsapp"
					onclick={handleWhatsAppDirect}
					use:pressSpring
				>
					<AppIcon name="brand-whatsapp" />
					<span>Pesan Langsung via WhatsApp</span>
				</button>

				<button
					type="button"
					class="btn-add-cart"
					onclick={handleAddToCart}
					use:pressSpring
				>
					<AppIcon name="shopping-cart-plus" />
					<span>Masukkan ke Keranjang</span>
				</button>

				<button type="button" class="btn-cancel" onclick={handleClose}>
					Batal
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(26, 22, 21, 0.72);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		z-index: 2500;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.25rem;
	}

	.modal-box {
		background: #ffffff;
		width: 100%;
		max-width: 500px;
		max-height: 92vh;
		max-height: 92dvh;
		overflow-y: auto;
		border-radius: var(--radius-xl);
		box-shadow: var(--shadow-xl);
		position: relative;
		border: 1px solid var(--color-brand-border);
		scrollbar-width: thin;
	}

	.modal-close-btn {
		position: absolute;
		top: 14px;
		right: 14px;
		width: 38px;
		height: 38px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.95);
		border: 1px solid var(--color-brand-border);
		color: var(--color-brand-charcoal);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		z-index: 10;
		transition: all var(--transition-fast);
	}

	.modal-close-btn:hover {
		background: var(--color-brand-red);
		color: white;
		border-color: var(--color-brand-red);
	}

	.item-header {
		display: flex;
		align-items: center;
		gap: 1.25rem;
		padding: 1.5rem;
		background: #faf6f0;
		border-bottom: 1px solid var(--color-brand-border);
	}

	.item-img {
		width: 84px;
		height: 84px;
		object-fit: cover;
		border-radius: var(--radius-md);
		background: white;
		box-shadow: var(--shadow-sm);
		border: 1px solid var(--color-brand-border-subtle);
		flex-shrink: 0;
	}

	.item-meta {
		flex: 1;
		min-width: 0;
	}

	.category-tag {
		font-size: 0.7rem;
		font-weight: 800;
		color: var(--color-brand-red);
		letter-spacing: 0.8px;
		display: block;
		margin-bottom: 0.2rem;
	}

	.item-title {
		font-family: var(--font-display);
		font-size: 1.35rem;
		font-weight: 850;
		color: var(--color-brand-dark);
		margin: 0 0 0.3rem 0;
		line-height: 1.25;
	}

	.price-wrap {
		display: flex;
		align-items: baseline;
		gap: 0.35rem;
	}

	.item-price {
		font-family: var(--font-display);
		font-size: 1.25rem;
		font-weight: 850;
		color: var(--color-brand-red);
	}

	.item-unit-label {
		font-size: 0.78rem;
		color: var(--color-brand-muted);
	}

	.modal-body {
		padding: 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 1.35rem;
	}

	.field-block {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.field-label-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.note-counter {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--color-brand-subtle);
		flex-shrink: 0;
	}

	.field-label {
		font-size: 0.88rem;
		font-weight: 750;
		color: var(--color-brand-dark);
		display: flex;
		align-items: baseline;
		gap: 0.4rem;
	}

	.opt-label {
		font-size: 0.78rem;
		font-weight: 500;
		color: var(--color-brand-muted);
	}

	.qty-picker {
		display: flex;
		align-items: center;
		max-width: 160px;
		border: 1px solid var(--color-brand-border);
		border-radius: var(--radius-sm);
		overflow: hidden;
		background: #ffffff;
	}

	.qty-btn {
		background: var(--color-brand-cream);
		border: none;
		width: 44px;
		height: 42px;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		font-size: 0.9rem;
		color: var(--color-brand-charcoal);
		transition: all var(--transition-fast);
	}

	.qty-btn:hover {
		background: var(--color-brand-gold-subtle);
		color: var(--color-brand-red);
	}

	.qty-input {
		flex: 1;
		border: none;
		text-align: center;
		font-weight: 800;
		font-size: 1.1rem;
		color: var(--color-brand-dark);
		outline: none;
		width: 50px;
		font-family: inherit;
	}

	.text-note {
		width: 100%;
		padding: 0.85rem;
		border: 1px solid var(--color-brand-border);
		border-radius: var(--radius-sm);
		font-family: inherit;
		font-size: 0.9rem;
		resize: vertical;
		background: #fffdf9;
		transition:
			border-color var(--transition-fast),
			box-shadow var(--transition-fast);
	}

	.text-note:focus {
		outline: none;
		border-color: var(--color-brand-red);
		background: #ffffff;
		box-shadow: 0 0 0 3px rgba(217, 35, 46, 0.12);
	}

	.subtotal-card {
		background: var(--color-brand-gold-subtle);
		border: 1px solid rgba(245, 158, 11, 0.35);
		border-radius: var(--radius-md);
		padding: 0.95rem 1.25rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.subtotal-left {
		display: flex;
		flex-direction: column;
	}

	.subtotal-label {
		font-size: 0.88rem;
		font-weight: 700;
		color: var(--color-brand-charcoal);
	}

	.subtotal-detail {
		font-size: 0.75rem;
		color: var(--color-brand-muted);
	}

	.subtotal-num {
		font-family: var(--font-display);
		font-size: 1.35rem;
		color: #b45309;
		font-weight: 900;
	}

	.modal-footer {
		padding: 0 1.5rem 1.5rem 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.btn-whatsapp {
		background: #15803d;
		color: white;
		border: none;
		padding: 0.9rem;
		border-radius: var(--radius-sm);
		font-weight: 750;
		font-size: 0.96rem;
		font-family: inherit;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		cursor: pointer;
		box-shadow: var(--shadow-xs);
		transition: background-color var(--transition-fast);
	}

	.btn-whatsapp:hover {
		background: #166534;
	}

	.btn-add-cart {
		background: var(--color-brand-gold-subtle);
		color: var(--color-brand-red);
		border: 1px solid rgba(217, 35, 46, 0.25);
		padding: 0.85rem;
		border-radius: var(--radius-md);
		font-weight: 750;
		font-size: 0.95rem;
		font-family: inherit;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		cursor: pointer;
		transition: all var(--transition-fast);
	}

	.btn-add-cart:hover {
		background: var(--color-brand-red);
		color: white;
		border-color: var(--color-brand-red);
	}

	.btn-cancel {
		background: none;
		border: 1px solid var(--color-brand-border);
		color: var(--color-brand-muted);
		padding: 0.7rem;
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		font-weight: 650;
		font-family: inherit;
		cursor: pointer;
		transition: all var(--transition-fast);
	}

	.btn-cancel:hover {
		background: var(--color-brand-cream);
		color: var(--color-brand-dark);
	}

	@media (max-width: 440px) {
		.modal-backdrop {
			padding: 0.75rem;
		}
		.item-header {
			padding: 1.15rem 1rem;
			gap: 0.85rem;
		}
		.item-img {
			width: 64px;
			height: 64px;
		}
		.item-title {
			font-size: 1.15rem;
		}
		.item-price {
			font-size: 1.1rem;
		}
		.modal-body {
			padding: 1rem;
			gap: 1rem;
		}
		.modal-footer {
			padding: 0 1rem 1.15rem;
		}
		.modal-close-btn {
			top: 10px;
			right: 10px;
			width: 34px;
			height: 34px;
		}
	}
</style>
