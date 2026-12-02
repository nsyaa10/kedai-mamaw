<script>
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { isCartOpen } from '#lib/stores/ui.js';
	import {
		cart,
		cartCount,
		cartTotal,
		formatRupiah,
		generateWhatsAppCheckoutUrl
	} from '#lib/stores/cart.js';
	import { getTransitionDuration, focusOnMount, pressSpring } from '#lib/utils/motion.js';
	import AppIcon from '#lib/components/AppIcon.svelte';

	const MAX_NAME_LEN = 50;
	const MAX_ADDR_LEN = 160;

	let customerName = $state('');
	let orderType = $state('Bawa Pulang (Take Away)');
	let customerAddress = $state('');
	let showValidation = $state(false);

	let nameInputEl = $state(null);
	let addrInputEl = $state(null);

	let nameTrimmed = $derived(customerName.trim());
	let addrTrimmed = $derived(customerAddress.trim());

	let nameError = $derived(
		showValidation && nameTrimmed.length < 2
			? 'Isi nama lengkap dulu (min. 2 huruf)'
			: ''
	);
	let addressError = $derived(
		showValidation && addrTrimmed.length < 5
			? 'Isi alamat lengkap dulu (min. 5 huruf)'
			: ''
	);

	function closeCart() {
		isCartOpen.set(false);
	}

	function handleOverlayClick(e) {
		if (e.target === e.currentTarget) {
			closeCart();
		}
	}

	function handleKeydown(e) {
		if (e.key === 'Escape' && $isCartOpen) {
			closeCart();
		}
	}

	function handleCheckout() {
		if ($cart.length === 0) return;

		if (nameTrimmed.length < 2 || addrTrimmed.length < 5) {
			showValidation = true;

			const targetEl = nameTrimmed.length < 2 ? nameInputEl : addrInputEl;
			if (targetEl) {
				targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
				setTimeout(() => targetEl.focus({ preventScroll: true }), 160);
			}
			return;
		}

		const url = generateWhatsAppCheckoutUrl($cart, {
			name: nameTrimmed,
			type: orderType,
			address: addrTrimmed
		});
		window.open(url, '_blank', 'noopener,noreferrer');
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if $isCartOpen}
	<!-- Overlay Backdrop -->
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		class="cart-overlay"
		onclick={handleOverlayClick}
		role="presentation"
		transition:fade={{ duration: getTransitionDuration(220) }}
	>
		<!-- Drawer Panel -->
		<div
			class="cart-drawer"
			role="dialog"
			aria-modal="true"
			aria-label="Keranjang Belanja Kedai Mie Mamaw"
			transition:fly={{ x: 420, duration: getTransitionDuration(300), easing: cubicOut }}
			use:focusOnMount
		>
			<!-- Header -->
			<div class="drawer-header">
				<div class="drawer-header-left">
					<div class="header-icon-box">
						<AppIcon name="shopping-bag" />
					</div>
					<div class="header-text">
						<h2>Keranjang Belanja</h2>
						<span class="header-subtitle">Pesanan Anda</span>
					</div>
				</div>
				<div class="drawer-header-right">
					<span class="count-badge" aria-label="{$cartCount} item dalam keranjang">
						<span class="badge-num">{$cartCount}</span>
						<span class="badge-label">Item</span>
					</span>
					<button type="button" class="close-btn" onclick={closeCart} aria-label="Tutup keranjang belanja">
						<AppIcon name="x" />
					</button>
				</div>
			</div>

			<!-- Body: Items or Empty State -->
			<div class="drawer-body">
				{#if $cart.length === 0}
					<div class="empty-state">
						<div class="empty-icon-wrap">
							<AppIcon name="bowl-chopsticks" />
						</div>
						<h3>Keranjang Masih Kosong</h3>
						<p>Perut lapar? Yuk pilih aneka mie pedas gurih dan cemilan lezat Kedai Mamaw sekarang!</p>
						<a href="/menu" class="btn-browse" onclick={closeCart}>
							<AppIcon name="tools-kitchen-2" />
							<span>Jelajahi Menu</span>
						</a>
					</div>
				{:else}
					<!-- Cart Items List -->
					<div class="cart-items-list">
						{#each $cart as item, index}
							<div class="cart-item-card">
								<img src={item.image} alt={item.name} class="item-thumb" />

								<div class="item-info">
									<h4 class="item-name" title={item.name}>{item.name}</h4>
									{#if item.note}
										<div class="item-note">
											<AppIcon name="edit" />
											<span>{item.note}</span>
										</div>
									{/if}
									<div class="price-row">
										<span class="item-price">{formatRupiah(item.price * item.quantity)}</span>
										{#if item.quantity > 1}
											<span class="unit-price">({item.quantity}x @ {formatRupiah(item.price)})</span>
										{/if}
									</div>
								</div>

								<div class="item-actions">
									<div class="qty-control" role="group" aria-label="Pengatur jumlah">
										<button
											type="button"
											class="qty-btn"
											onclick={() => cart.updateQuantity(index, -1)}
											aria-label="Kurangi jumlah {item.name}"
										>
											<AppIcon name="minus" />
										</button>
										<span class="qty-num">{item.quantity}</span>
										<button
											type="button"
											class="qty-btn"
											onclick={() => cart.updateQuantity(index, 1)}
											aria-label="Tambah jumlah {item.name}"
										>
											<AppIcon name="plus" />
										</button>
									</div>

									<button
										type="button"
										class="remove-btn"
										onclick={() => cart.removeItem(index)}
										title="Hapus {item.name} dari keranjang"
										aria-label="Hapus {item.name}"
									>
										<AppIcon name="trash" />
									</button>
								</div>
							</div>
						{/each}
					</div>

					<!-- Customer Details Form (Required before WhatsApp Checkout) -->
					<div class="customer-info-box" class:has-validation-alert={showValidation && (Boolean(nameError) || Boolean(addressError))}>
						<div class="info-box-header">
							<AppIcon name="user-edit" />
							<h4>Data Pemesan <span class="req-star" aria-hidden="true">*</span></h4>
						</div>
						<p class="info-box-desc">Lengkapi nama dan alamat sebelum kirim pesanan.</p>

						<div class="form-group">
							<div class="label-row">
								<label for="custName">Nama Pemesan <span class="req-star">*</span></label>
								<span class="char-counter">{customerName.length}/{MAX_NAME_LEN}</span>
							</div>
							<input
								id="custName"
								type="text"
								maxlength={MAX_NAME_LEN}
								required
								bind:this={nameInputEl}
								bind:value={customerName}
								placeholder="Contoh: Kak Dinda"
								class="input-field"
								class:input-error={Boolean(nameError)}
								aria-invalid={Boolean(nameError)}
								aria-describedby={nameError ? 'custNameError' : undefined}
							/>
							{#if nameError}
								<span id="custNameError" class="field-error-msg">
									<AppIcon name="alert-circle" /> {nameError}
								</span>
							{/if}
						</div>

						<div class="form-group">
							<label for="ordType">Jenis Pesanan <span class="req-star">*</span></label>
							<select id="ordType" bind:value={orderType} class="input-field select-field">
								<option value="Bawa Pulang (Take Away)">Bawa Pulang (Take Away)</option>
								<option value="Makan di Tempat (Dine In)">Makan di Tempat (Dine In)</option>
								<option value="Antar / Delivery">Antar / Delivery</option>
								<option value="Frozen Food (Kemasan Beku)">Frozen Food (Kemasan Beku)</option>
							</select>
						</div>

						<div class="form-group">
							<div class="label-row">
								<label for="custAddr">Alamat Lengkap <span class="req-star">*</span></label>
								<span class="char-counter">{customerAddress.length}/{MAX_ADDR_LEN}</span>
							</div>
							<textarea
								id="custAddr"
								rows="2"
								maxlength={MAX_ADDR_LEN}
								required
								bind:this={addrInputEl}
								bind:value={customerAddress}
								placeholder="Contoh: Perum Jayasampurna Blok B No. 12, Bekasi"
								class="input-field textarea-field"
								class:input-error={Boolean(addressError)}
								aria-invalid={Boolean(addressError)}
								aria-describedby={addressError ? 'custAddrError' : undefined}
							></textarea>
							{#if addressError}
								<span id="custAddrError" class="field-error-msg">
									<AppIcon name="alert-circle" /> {addressError}
								</span>
							{/if}
						</div>
					</div>
				{/if}
			</div>

			<!-- Footer Checkout Section -->
			{#if $cart.length > 0}
				<div class="drawer-footer">
					<div class="summary-card">
						<div class="summary-line">
							<span class="summary-label">Total Pesanan:</span>
							<span class="summary-val">{formatRupiah($cartTotal)}</span>
						</div>
						<span class="summary-hint">Harga belum termasuk ongkir jika memilih delivery</span>
					</div>

					<button type="button" class="btn-checkout" onclick={handleCheckout} use:pressSpring>
						<AppIcon name="brand-whatsapp" />
						<span>Kirim Pesanan ke WhatsApp</span>
					</button>

					<div class="footer-extra-actions">
						<button type="button" class="btn-clear" onclick={() => cart.clear()}>
							<AppIcon name="trash" />
							<span>Kosongkan Keranjang</span>
						</button>
						<span class="fast-info">
							<AppIcon name="bolt" /> Langsung ke WhatsApp Mamaw
						</span>
					</div>
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.cart-overlay {
		position: fixed;
		inset: 0;
		background: rgba(26, 22, 21, 0.68);
		backdrop-filter: blur(6px);
		-webkit-backdrop-filter: blur(6px);
		z-index: 2000;
		display: flex;
		justify-content: flex-end;
	}

	.cart-drawer {
		width: 100%;
		max-width: 480px;
		height: 100%;
		height: 100dvh;
		background: #FFFFFF;
		box-shadow: -8px 0 35px rgba(0, 0, 0, 0.28);
		display: flex;
		flex-direction: column;
		overflow-y: auto;
		overflow-x: hidden;
		overscroll-behavior: contain;
		-webkit-overflow-scrolling: touch;
		position: relative;
	}

	@media (max-width: 480px) {
		.cart-drawer {
			max-width: 100%;
		}
	}

	/* Header (sticky at top of the single scroll container) */
	.drawer-header {
		position: sticky;
		top: 0;
		z-index: 10;
		padding: calc(1.05rem + env(safe-area-inset-top, 0px)) 1.35rem 1.05rem;
		background: #FFFDF9;
		border-bottom: 1px solid var(--color-brand-border);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-shrink: 0;
	}

	.drawer-header-left {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-width: 0;
		flex: 1;
	}

	.header-icon-box {
		width: 38px;
		height: 38px;
		border-radius: var(--radius-sm);
		background: var(--color-brand-gold-subtle);
		color: var(--color-brand-red);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1.1rem;
		border: 1px solid rgba(245, 158, 11, 0.3);
		flex-shrink: 0;
	}

	.header-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.header-text h2 {
		font-family: var(--font-display);
		font-size: 1.18rem;
		font-weight: 850;
		margin: 0;
		color: var(--color-brand-dark);
		line-height: 1.2;
		white-space: nowrap;
	}

	.header-subtitle {
		font-size: 0.75rem;
		color: var(--color-brand-muted);
		display: block;
		white-space: nowrap;
	}

	.drawer-header-right {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		flex-shrink: 0;
	}

	.count-badge {
		background: var(--color-brand-red);
		color: white;
		font-size: 0.75rem;
		font-weight: 750;
		padding: 0.3rem 0.75rem;
		border-radius: var(--radius-full);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
		white-space: nowrap;
		flex-shrink: 0;
		line-height: 1;
		box-shadow: 0 2px 6px rgba(217, 35, 46, 0.25);
	}

	.badge-num {
		font-weight: 850;
	}

	.badge-label {
		font-weight: 600;
		letter-spacing: 0.2px;
	}

	.close-btn {
		background: var(--color-brand-cream);
		border: 1px solid var(--color-brand-border);
		font-size: 1.05rem;
		color: var(--color-brand-charcoal);
		cursor: pointer;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: all var(--transition-fast);
		flex-shrink: 0;
	}

	.close-btn:hover {
		background: var(--color-brand-red);
		color: #FFFFFF;
		border-color: var(--color-brand-red);
	}

	@media (max-width: 400px) {
		.drawer-header {
			padding: 0.85rem 1rem;
			gap: 0.5rem;
		}

		.drawer-header-left {
			gap: 0.55rem;
		}

		.header-icon-box {
			width: 34px;
			height: 34px;
			font-size: 0.95rem;
		}

		.header-text h2 {
			font-size: 1.05rem;
		}

		.header-subtitle {
			font-size: 0.7rem;
		}

		.drawer-header-right {
			gap: 0.45rem;
		}

		.count-badge {
			font-size: 0.7rem;
			padding: 0.25rem 0.55rem;
			gap: 0.25rem;
		}

		.close-btn {
			width: 34px;
			height: 34px;
			font-size: 0.95rem;
		}
	}

	/* Body (flows naturally in single scroll container with footer) */
	.drawer-body {
		flex: 1 0 auto;
		padding: 1.25rem 1.35rem;
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		background: #FAFAF8;
	}

	/* Empty State */
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		padding: 3.5rem 1.5rem;
		margin: auto 0;
	}

	.empty-icon-wrap {
		width: 86px;
		height: 86px;
		background: var(--color-brand-gold-subtle);
		border: 2px dashed var(--color-brand-gold);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 2.4rem;
		color: var(--color-brand-red);
		margin-bottom: 1.5rem;
	}

	.empty-state h3 {
		font-family: var(--font-display);
		font-size: 1.35rem;
		font-weight: 850;
		color: var(--color-brand-dark);
		margin-bottom: 0.5rem;
	}

	.empty-state p {
		color: var(--color-brand-muted);
		font-size: 0.92rem;
		margin-bottom: 1.75rem;
		line-height: 1.6;
		max-width: 320px;
	}

	.btn-browse {
		background: var(--color-brand-red);
		color: white;
		text-decoration: none;
		padding: 0.85rem 1.85rem;
		border-radius: var(--radius-full);
		font-weight: 750;
		font-size: 0.95rem;
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		box-shadow: var(--shadow-glow-red);
		transition: all var(--transition-fast);
	}

	.btn-browse:hover {
		background: var(--color-brand-red-hover);
		transform: translateY(-2px);
	}

	/* Cart Items List */
	.cart-items-list {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.cart-item-card {
		display: flex;
		align-items: center;
		gap: 0.95rem;
		padding: 0.95rem;
		background: #FFFFFF;
		border: 1px solid var(--color-brand-border);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-xs);
		transition: border-color var(--transition-fast);
	}

	.cart-item-card:hover {
		border-color: var(--color-brand-gold);
	}

	.item-thumb {
		width: 66px;
		height: 66px;
		object-fit: cover;
		border-radius: var(--radius-sm);
		background: var(--color-brand-gold-subtle);
		flex-shrink: 0;
		border: 1px solid var(--color-brand-border-subtle);
	}

	.item-info {
		flex: 1;
		min-width: 0;
	}

	.item-name {
		font-family: var(--font-display);
		font-size: 0.98rem;
		font-weight: 800;
		color: var(--color-brand-dark);
		margin: 0 0 0.25rem 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.item-note {
		font-size: 0.72rem;
		color: #92400E;
		background: #FEF3C7;
		padding: 0.2rem 0.55rem;
		border-radius: 4px;
		margin: 0.25rem 0;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		max-width: 100%;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.price-row {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.item-price {
		font-family: var(--font-display);
		font-size: 0.98rem;
		font-weight: 850;
		color: var(--color-brand-red);
		white-space: nowrap;
	}

	.unit-price {
		font-size: 0.72rem;
		color: var(--color-brand-muted);
		white-space: nowrap;
	}

	.item-actions {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.55rem;
		flex-shrink: 0;
	}

	.qty-control {
		display: flex;
		align-items: center;
		background: #FFFFFF;
		border: 1px solid var(--color-brand-border);
		border-radius: var(--radius-sm);
		overflow: hidden;
	}

	.qty-btn {
		background: none;
		border: none;
		width: 30px;
		height: 30px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.78rem;
		color: var(--color-brand-charcoal);
		cursor: pointer;
		transition: background var(--transition-fast), color var(--transition-fast);
	}

	.qty-btn:hover {
		background: var(--color-brand-gold-subtle);
		color: var(--color-brand-red);
	}

	.qty-num {
		min-width: 28px;
		text-align: center;
		font-size: 0.88rem;
		font-weight: 800;
		color: var(--color-brand-dark);
	}

	.remove-btn {
		background: none;
		border: none;
		color: var(--color-brand-subtle);
		font-size: 0.9rem;
		cursor: pointer;
		padding: 0.3rem;
		border-radius: 4px;
		transition: color var(--transition-fast);
	}

	.remove-btn:hover {
		color: var(--color-brand-red);
	}

	/* Customer Details Form */
	.customer-info-box {
		background: #FFFFFF;
		border: 1.5px solid var(--color-brand-border);
		border-radius: var(--radius-md);
		padding: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		box-shadow: var(--shadow-xs);
		transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
	}

	.customer-info-box.has-validation-alert {
		border-color: rgba(217, 35, 46, 0.55);
		box-shadow: 0 0 0 3px rgba(217, 35, 46, 0.08);
	}

	.info-box-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--color-brand-dark);
	}

	.info-box-header :global(.app-icon) {
		color: var(--color-brand-red);
	}

	.info-box-header h4 {
		font-family: var(--font-display);
		font-size: 0.95rem;
		font-weight: 800;
		margin: 0;
	}

	.req-star {
		color: var(--color-brand-red);
		font-weight: 800;
	}

	.info-box-desc {
		font-size: 0.78rem;
		color: var(--color-brand-muted);
		margin-top: -0.35rem;
		margin-bottom: 0.25rem;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.label-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.form-group label {
		font-size: 0.78rem;
		font-weight: 750;
		color: var(--color-brand-charcoal);
	}

	.char-counter {
		font-size: 0.7rem;
		font-weight: 600;
		color: var(--color-brand-subtle);
	}

	.input-field {
		padding: 0.6rem 0.85rem;
		border: 1.5px solid var(--color-brand-border);
		border-radius: var(--radius-sm);
		font-size: 0.88rem;
		font-family: inherit;
		background: #FFFDF9;
		color: var(--color-brand-dark);
		width: 100%;
		box-sizing: border-box;
		transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
	}

	.textarea-field {
		resize: none;
		line-height: 1.45;
	}

	.input-field:focus {
		outline: none;
		border-color: var(--color-brand-red);
		background: #FFFFFF;
		box-shadow: 0 0 0 3px rgba(217, 35, 46, 0.12);
	}

	.input-field.input-error {
		border-color: var(--color-brand-red);
		background: #FEF2F2;
	}

	.field-error-msg {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.74rem;
		font-weight: 650;
		color: var(--color-brand-red);
	}

	.select-field {
		cursor: pointer;
	}

	/* Drawer Footer (flows cleanly inside single scroll) */
	.drawer-footer {
		padding: 1.2rem 1.35rem calc(1.5rem + env(safe-area-inset-bottom, 0px));
		background: #FFFFFF;
		border-top: 1px solid var(--color-brand-border);
		flex-shrink: 0;
	}

	@media (max-width: 400px) {
		.drawer-body {
			padding: 1rem;
			gap: 1rem;
		}
		.cart-item-card {
			padding: 0.8rem;
			gap: 0.75rem;
		}
		.item-thumb {
			width: 56px;
			height: 56px;
		}
		.drawer-footer {
			padding: 1rem 1rem calc(1.35rem + env(safe-area-inset-bottom, 0px));
		}
	}

	.summary-card {
		background: var(--color-brand-cream);
		border-radius: var(--radius-sm);
		padding: 0.85rem 1rem;
		margin-bottom: 1.15rem;
		border: 1px solid var(--color-brand-border-subtle);
	}

	.summary-line {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}

	.summary-label {
		font-size: 0.95rem;
		color: var(--color-brand-charcoal);
		font-weight: 700;
	}

	.summary-val {
		font-family: var(--font-display);
		font-size: 1.45rem;
		font-weight: 850;
		color: var(--color-brand-red);
	}

	.summary-hint {
		display: block;
		font-size: 0.72rem;
		color: var(--color-brand-muted);
		margin-top: 0.25rem;
	}

	.btn-checkout {
		width: 100%;
		background: #15803D;
		color: white;
		border: none;
		padding: 0.92rem 1.25rem;
		border-radius: var(--radius-sm);
		font-weight: 750;
		font-size: 0.98rem;
		font-family: inherit;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		cursor: pointer;
		box-shadow: var(--shadow-xs);
		transition: background-color var(--transition-fast);
	}

	.btn-checkout:hover {
		background: #166534;
	}

	.footer-extra-actions {
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.85rem;
		font-size: 0.76rem;
	}

	.btn-clear {
		background: none;
		border: none;
		color: var(--color-brand-muted);
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-family: inherit;
		transition: color var(--transition-fast);
	}

	.btn-clear:hover {
		color: var(--color-brand-red);
	}

	.fast-info {
		color: var(--color-brand-muted);
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}

	.fast-info :global(.app-icon) {
		color: var(--color-brand-gold);
	}
</style>