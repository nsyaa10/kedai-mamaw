<script>
	import { page } from "$app/state";
	import { fade, fly } from "svelte/transition";
	import { cubicOut } from "svelte/easing";
	import { cartCount } from "#lib/stores/cart.js";
	import { isCartOpen, isMobileMenuOpen } from "#lib/stores/ui.js";
	import { storeInfo } from "#lib/data/store-info.js";
	import {
		getTransitionDuration,
		focusOnMount,
		pressSpring,
	} from "#lib/utils/motion.js";
	import AppIcon from "#lib/components/AppIcon.svelte";

	let scrollY = $state(0);
	let isScrolled = $derived(scrollY > 36);

	function toggleCart() {
		isCartOpen.update((v) => !v);
	}

	function toggleMobileMenu() {
		isMobileMenuOpen.update((v) => !v);
	}

	function closeMobileMenu() {
		isMobileMenuOpen.set(false);
	}

	function handleKeydown(e) {
		if (e.key === "Escape" && $isMobileMenuOpen) {
			closeMobileMenu();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} bind:scrollY />

<!-- Top store hours & location bar -->
<div class="top-announcement">
	<div class="top-announcement-content">
		<span class="announcement-main-text"
			>Buka Setiap Hari: <strong>09.00 - 21.00 WIB</strong> • Gerbang Jayasampurna,
			Bekasi</span
		>
		<span class="announcement-info-badge"
			>100% Halal &amp; Dimasak Fresh</span
		>
	</div>
</div>

<header class="navbar-wrapper" class:scrolled={isScrolled}>
	<div class="navbar-container">
		<!-- Brand Logo -->
		<a
			href="/"
			class="brand-link"
			onclick={closeMobileMenu}
			aria-label="Beranda Kedai Mie Mamaw"
		>
			<div class="logo-frame">
				<img
					src="/logo-mamaw.png"
					alt="Logo Kedai Mie Mamaw"
					class="brand-logo"
				/>
			</div>
			<div class="brand-text">
				<span class="brand-title">KEDAI MIE MAMAW</span>
				<span class="brand-subtitle">{storeInfo.tagline}</span>
			</div>
		</a>

		<!-- Desktop Navigation Links: Clean, Focused 2 Essential Pages -->
		<nav class="desktop-nav" aria-label="Navigasi Utama">
			<a
				href="/"
				class="nav-link"
				class:active={page.url.pathname === "/"}
			>
				<AppIcon name="home" />
				<span>Beranda</span>
			</a>
			<a
				href="/menu"
				class="nav-link"
				class:active={page.url.pathname === "/menu"}
			>
				<AppIcon name="tools-kitchen-2" />
				<span>Menu Lengkap</span>
			</a>
		</nav>

		<!-- Right Actions: Single Primary Cart Action + Mobile Hamburger -->
		<div class="nav-actions">
			<button
				type="button"
				class="cart-toggle-btn"
				onclick={toggleCart}
				aria-label="Buka Keranjang Belanja ({$cartCount} item)"
				title="Keranjang Belanja"
				use:pressSpring
			>
				<span class="cart-icon-wrap">
					<AppIcon name="shopping-bag" />
				</span>
				<span class="cart-btn-label">Keranjang</span>
				{#if $cartCount > 0}
					<span class="cart-badge-count">{$cartCount}</span>
				{/if}
			</button>

			<!-- Mobile Hamburger Toggle -->
			<button
				type="button"
				class="mobile-menu-btn"
				onclick={toggleMobileMenu}
				aria-label={$isMobileMenuOpen
					? "Tutup navigasi"
					: "Buka navigasi"}
				aria-expanded={$isMobileMenuOpen}
			>
				<AppIcon name={$isMobileMenuOpen ? "x" : "menu-2"} />
			</button>
		</div>
	</div>
</header>

	<!-- Mobile Drawer with Full Viewport Overlay & Smooth Off-Canvas Panel (outside sticky header stacking context) -->
	{#if $isMobileMenuOpen}
		<!-- Full Viewport Dark Backdrop with Blur -->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<div
			class="mobile-drawer-overlay"
			onclick={closeMobileMenu}
			role="presentation"
			transition:fade={{ duration: getTransitionDuration(220) }}
		></div>

		<!-- Off-Canvas Modern Navigation Drawer from Right -->
		<div
			class="mobile-drawer-panel"
			role="dialog"
			aria-modal="true"
			aria-label="Menu Navigasi Mobile"
			transition:fly={{
				x: 360,
				duration: getTransitionDuration(280),
				easing: cubicOut,
			}}
			use:focusOnMount
		>
			<!-- Header -->
			<div class="mobile-drawer-header">
				<div class="drawer-header-brand">
					<span class="mobile-nav-title">Menu Navigasi</span>
					<span class="status-live-tag"> Buka 09.00 – 21.00 </span>
				</div>
				<button
					type="button"
					class="drawer-close-btn"
					onclick={closeMobileMenu}
					aria-label="Tutup navigasi"
				>
					<AppIcon name="x" />
				</button>
			</div>

			<!-- Scrollable Navigation Items -->
			<div class="mobile-drawer-body">
				<div class="drawer-nav-group">
					<div class="drawer-section-label">Halaman Utama</div>
					<div class="mobile-links-list">
						<a
							href="/"
							class="mobile-link"
							class:active={page.url.pathname === "/"}
							onclick={closeMobileMenu}
						>
							<span class="mobile-icon-box"
								><AppIcon name="home" /></span
							>
							<div class="mobile-link-text">
								<strong>Beranda</strong>
								<small>Profil, cerita & suasana kedai</small>
							</div>
							<AppIcon name="chevron-right" class="link-arrow" />
						</a>
						<a
							href="/menu"
							class="mobile-link"
							class:active={page.url.pathname === "/menu"}
							onclick={closeMobileMenu}
						>
							<span class="mobile-icon-box"
								><AppIcon name="tools-kitchen-2" /></span
							>
							<div class="mobile-link-text">
								<strong>Menu Lengkap</strong>
								<small>Katalog olahan mie, wonton &amp; bakso</small>
							</div>
							<AppIcon name="chevron-right" class="link-arrow" />
						</a>
					</div>
				</div>

				<!-- Quick Location & Operating Hours Card -->
				<div class="drawer-location-card">
					<div class="loc-card-header">
						<div class="loc-icon-pill">
							<AppIcon name="building-store" />
						</div>
						<div class="loc-header-text">
							<strong>Kunjungi Kedai Kami</strong>
							<span class="loc-status-text">
								{storeInfo.openingHours}
							</span>
						</div>
					</div>
					<p class="loc-address-text">
						<AppIcon name="map-pin" />
						{storeInfo.address}
					</p>
					<a
						href="https://maps.google.com/?q={encodeURIComponent(
							storeInfo.address,
						)}"
						target="_blank"
						rel="noopener noreferrer"
						class="btn-drawer-maps"
					>
						<AppIcon name="directions" />
						<span>Petunjuk Arah Google Maps</span>
						<AppIcon name="external-link" class="small-ext" />
					</a>
				</div>
			</div>

			<!-- Bottom Sticky Actions -->
			<div class="mobile-drawer-footer">
				<button
					type="button"
					class="mobile-cart-action"
					onclick={() => {
						closeMobileMenu();
						toggleCart();
					}}
				>
					<span class="m-cart-left">
						<AppIcon name="shopping-bag" />
						<span>Keranjang Belanja</span>
					</span>
					<span class="m-cart-badge">{$cartCount} Item</span>
				</button>

				<a
					href="https://wa.me/{storeInfo.whatsappNumber}?text=Halo%20Kedai%20Mie%20Mamaw,%20saya%20mau%20pesan"
					target="_blank"
					rel="noopener noreferrer"
					class="mobile-wa-action"
					onclick={closeMobileMenu}
				>
					<AppIcon name="brand-whatsapp" />
					<span>Chat & Pesan via WhatsApp</span>
				</a>
			</div>
		</div>
	{/if}

<style>
	.navbar-wrapper {
		position: sticky;
		top: 0;
		left: 0;
		right: 0;
		z-index: 1000;
		background: rgba(250, 246, 240, 0.88);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		border-bottom: 1px solid rgba(239, 230, 216, 0.75);
		box-shadow: 0 1px 4px rgba(26, 22, 21, 0.02);
		transition:
			background 0.3s cubic-bezier(0.165, 0.84, 0.44, 1),
			box-shadow 0.3s cubic-bezier(0.165, 0.84, 0.44, 1),
			border-color 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
		width: 100%;
		max-width: 100vw;
	}

	.navbar-wrapper.scrolled {
		background: rgba(255, 253, 249, 0.96);
		backdrop-filter: blur(18px);
		-webkit-backdrop-filter: blur(18px);
		border-bottom: 1px solid var(--color-brand-border);
		box-shadow: 0 6px 24px rgba(48, 35, 31, 0.08);
	}

	.navbar-wrapper.scrolled .navbar-container {
		padding-top: 0.38rem;
		padding-bottom: 0.38rem;
	}

	.navbar-wrapper.scrolled .logo-frame {
		width: 38px;
		height: 38px;
	}

	/* Top announcement bar */
	.top-announcement {
		background: #231a17;
		color: #e7ded3;
		font-size: 0.75rem;
		padding: 0.36rem clamp(1.5rem, 4vw, 3.5rem);
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
		width: 100%;
	}

	.top-announcement-content {
		max-width: 1200px;
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.announcement-main-text {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.announcement-info-badge {
		color: #d7c9ba;
		font-size: 0.72rem;
		font-weight: 600;
		flex-shrink: 0;
	}

	/* Main nav container */
	.navbar-container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0.55rem clamp(1.5rem, 4vw, 3.5rem);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		box-sizing: border-box;
		transition: padding 0.28s cubic-bezier(0.165, 0.84, 0.44, 1);
	}

	/* Brand Lockup */
	.brand-link {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		text-decoration: none;
		color: inherit;
		flex-shrink: 0;
		min-width: 0;
	}

	.logo-frame {
		width: 42px;
		height: 42px;
		border-radius: 50%;
		background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
		border: 2px solid var(--color-brand-gold);
		padding: 2px;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4px 12px rgba(217, 35, 46, 0.15);
		transition:
			transform var(--transition-spring),
			box-shadow var(--transition-normal);
		flex-shrink: 0;
	}

	.brand-link:hover .logo-frame {
		transform: rotate(-6deg) scale(1.06);
		box-shadow: 0 6px 18px rgba(217, 35, 46, 0.25);
	}

	.brand-logo {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: 50%;
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.brand-title {
		font-family: var(--font-display);
		font-size: 1.12rem;
		font-weight: 850;
		color: var(--color-brand-red);
		letter-spacing: -0.3px;
		line-height: 1.15;
		white-space: nowrap;
	}

	.brand-subtitle {
		font-size: 0.7rem;
		color: var(--color-brand-muted);
		font-weight: 600;
		letter-spacing: 0.2px;
		white-space: nowrap;
		line-height: 1.2;
	}

	/* Desktop Navigation Links */
	.desktop-nav {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		flex-shrink: 0;
	}

	.nav-link {
		font-size: 0.9rem;
		font-weight: 650;
		color: var(--color-brand-charcoal);
		text-decoration: none;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.5rem 0.9rem;
		border-radius: var(--radius-sm);
		transition:
			color 0.18s ease,
			background-color 0.18s ease;
		position: relative;
		white-space: nowrap;
		flex-shrink: 0;
		line-height: 1;
	}

	.nav-link span {
		white-space: nowrap;
	}

	.nav-link :global(.app-icon) {
		font-size: 0.92rem;
		opacity: 0.72;
		transition: opacity var(--transition-fast);
		flex-shrink: 0;
	}

	.nav-link:hover {
		color: var(--color-brand-red);
		background: rgba(48, 35, 31, 0.04);
	}

	.nav-link:hover :global(.app-icon) {
		opacity: 1;
	}

	.nav-link.active {
		color: var(--color-brand-red);
		font-weight: 800;
	}

	.nav-link.active::after {
		content: "";
		position: absolute;
		bottom: 2px;
		left: 0.9rem;
		right: 0.9rem;
		height: 2px;
		background: var(--color-brand-red);
		border-radius: 2px;
	}

	.nav-link.active :global(.app-icon) {
		color: var(--color-brand-red);
		opacity: 1;
	}

	/* Nav Action Buttons */
	.nav-actions {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex-shrink: 0;
	}

	.cart-toggle-btn {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		height: 40px;
		box-sizing: border-box;
		background: #ffffff;
		color: var(--color-brand-dark);
		border: 1px solid var(--color-brand-border);
		padding: 0 0.95rem;
		border-radius: var(--radius-full);
		font-size: 0.85rem;
		font-weight: 700;
		font-family: inherit;
		cursor: pointer;
		box-shadow: var(--shadow-xs);
		transition: all var(--transition-fast);
		white-space: nowrap;
		flex-shrink: 0;
	}

	.cart-icon-wrap {
		color: var(--color-brand-red);
		font-size: 0.95rem;
		display: flex;
		align-items: center;
		flex-shrink: 0;
	}

	.cart-toggle-btn:hover {
		border-color: var(--color-brand-gold);
		background: var(--color-brand-gold-subtle);
		transform: translateY(-1px);
		box-shadow: var(--shadow-sm);
	}

	.cart-badge-count {
		background: var(--color-brand-red);
		color: white;
		font-size: 0.7rem;
		font-weight: 800;
		min-width: 20px;
		height: 20px;
		padding: 0 5px;
		border-radius: var(--radius-full);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 2px 6px rgba(217, 35, 46, 0.4);
		animation: badgeBounce 0.4s ease;
		line-height: 1;
		flex-shrink: 0;
	}

	.mobile-menu-btn {
		display: none;
		background: #ffffff;
		border: 1px solid var(--color-brand-border);
		width: 42px;
		height: 42px;
		border-radius: var(--radius-sm);
		font-size: 1.15rem;
		color: var(--color-brand-dark);
		cursor: pointer;
		align-items: center;
		justify-content: center;
		transition: all var(--transition-fast);
		flex-shrink: 0;
	}

	.mobile-menu-btn:hover {
		background: var(--color-brand-cream);
		color: var(--color-brand-red);
	}

	/* Mobile Drawer Dropdown & Full Viewport Backdrop */
	.mobile-drawer-overlay {
		display: flex;
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.48);
		backdrop-filter: blur(4px);
		-webkit-backdrop-filter: blur(4px);
		z-index: 1100;
	}

	/* Off-Canvas Modern Navigation Drawer from Right */
	.mobile-drawer-panel {
		display: flex;
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		height: 100vh;
		height: 100dvh;
		width: 88vw;
		max-width: 360px;
		background: #ffffff;
		border-top-left-radius: 20px;
		border-bottom-left-radius: 20px;
		border-left: 2px solid rgba(245, 158, 11, 0.35);
		box-shadow: -8px 0 32px rgba(26, 22, 21, 0.24);
		flex-direction: column;
		z-index: 1101;
		overflow: hidden;
	}

	.mobile-drawer-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: calc(1.15rem + env(safe-area-inset-top, 0px)) 1.15rem 0.85rem;
		border-bottom: 1px solid var(--color-brand-border-subtle);
		background: #fffdf9;
		flex-shrink: 0;
	}

	.drawer-header-brand {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		min-width: 0;
	}

	.drawer-close-btn {
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: var(--color-brand-cream);
		border: 1px solid var(--color-brand-border);
		color: var(--color-brand-charcoal);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		font-size: 0.95rem;
		transition: all var(--transition-fast);
		flex-shrink: 0;
	}

	.drawer-close-btn:hover {
		background: var(--color-brand-red);
		color: white;
		border-color: var(--color-brand-red);
		transform: rotate(90deg);
	}

	.mobile-nav-title {
		font-size: 0.74rem;
		font-weight: 800;
		color: var(--color-brand-muted);
		text-transform: uppercase;
		letter-spacing: 0.6px;
		line-height: 1;
	}

	.status-live-tag {
		font-size: 0.72rem;
		font-weight: 700;
		color: var(--color-brand-green);
		background: var(--color-brand-green-subtle);
		border: 1px solid rgba(16, 185, 129, 0.25);
		padding: 0.18rem 0.55rem;
		border-radius: var(--radius-full);
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		line-height: 1;
	}

	.mobile-drawer-body {
		flex: 1;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 0.85rem 1.15rem;
		display: flex;
		flex-direction: column;
	}

	.mobile-links-list {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.mobile-link {
		text-decoration: none;
		color: var(--color-brand-dark);
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.55rem 0.75rem;
		border-radius: var(--radius-md);
		transition: all var(--transition-fast);
		background: #faf8f5;
		border: 1px solid #efeae2;
		box-sizing: border-box;
	}

	.mobile-link:hover {
		background: #fdf4e7;
		border-color: rgba(245, 158, 11, 0.35);
	}

	.mobile-link.active {
		background: #fef2f2;
		border-color: rgba(217, 35, 46, 0.35);
		box-shadow: 0 2px 8px rgba(217, 35, 46, 0.08);
	}

	.mobile-link.active .mobile-link-text strong {
		color: var(--color-brand-red);
	}

	.mobile-link.active .mobile-icon-box {
		background: var(--color-brand-red);
		color: #ffffff;
		border-color: var(--color-brand-red);
		box-shadow: 0 2px 6px rgba(217, 35, 46, 0.25);
	}

	.mobile-link.active :global(.link-arrow) {
		color: var(--color-brand-red);
	}

	.mobile-icon-box {
		width: 34px;
		height: 34px;
		border-radius: var(--radius-sm);
		background: #ffffff;
		color: var(--color-brand-charcoal);
		border: 1px solid var(--color-brand-border-subtle);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.88rem;
		flex-shrink: 0;
		transition: all var(--transition-fast);
	}

	.mobile-link-text {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
	}

	.mobile-link-text strong {
		font-size: 0.88rem;
		font-weight: 750;
		line-height: 1.2;
		color: var(--color-brand-dark);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.mobile-link-text small {
		font-size: 0.7rem;
		color: var(--color-brand-muted);
		line-height: 1.2;
		margin-top: 1px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	:global(.link-arrow) {
		font-size: 0.72rem;
		color: var(--color-brand-subtle);
		flex-shrink: 0;
	}

	.drawer-section-label {
		font-size: 0.68rem;
		font-weight: 800;
		color: var(--color-brand-muted);
		text-transform: uppercase;
		letter-spacing: 0.8px;
		margin-bottom: 0.45rem;
		padding-left: 0.2rem;
	}

	.drawer-nav-group {
		margin-bottom: 1.15rem;
	}

	.drawer-location-card {
		margin-top: auto;
		background: linear-gradient(135deg, #fffdf9 0%, #faf5ed 100%);
		border: 1px solid rgba(245, 185, 66, 0.35);
		border-radius: var(--radius-lg);
		padding: 1rem;
		box-shadow: 0 4px 16px rgba(48, 35, 31, 0.05);
	}

	.loc-card-header {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		margin-bottom: 0.5rem;
	}

	.loc-icon-pill {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: rgba(217, 35, 46, 0.1);
		color: var(--color-brand-red);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.9rem;
		flex-shrink: 0;
	}

	.loc-header-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.loc-header-text strong {
		font-size: 0.84rem;
		font-weight: 800;
		color: var(--color-brand-dark);
		line-height: 1.2;
	}

	.loc-status-text {
		font-size: 0.68rem;
		font-weight: 700;
		color: var(--color-brand-green);
		display: flex;
		align-items: center;
		gap: 0.3rem;
		margin-top: 1px;
	}

	.loc-address-text {
		font-size: 0.76rem;
		color: var(--color-brand-charcoal);
		line-height: 1.35;
		margin: 0 0 0.75rem;
	}

	.loc-address-text :global(.app-icon) {
		color: var(--color-brand-red);
		margin-right: 0.2rem;
	}

	.btn-drawer-maps {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		width: 100%;
		padding: 0.55rem 0.75rem;
		background: #ffffff;
		color: var(--color-brand-dark);
		border: 1px solid var(--color-brand-border);
		border-radius: var(--radius-md);
		font-size: 0.78rem;
		font-weight: 750;
		text-decoration: none;
		box-shadow: var(--shadow-xs);
		transition: all var(--transition-fast);
		box-sizing: border-box;
	}

	.btn-drawer-maps:hover {
		background: var(--color-brand-gold-subtle);
		border-color: var(--color-brand-gold);
		color: var(--color-brand-red-dark);
	}

	:global(.small-ext) {
		font-size: 0.72rem;
		opacity: 0.7;
	}

	.mobile-drawer-footer {
		padding: 0.85rem 1.15rem calc(1rem + env(safe-area-inset-bottom, 0px));
		border-top: 1px solid var(--color-brand-border-subtle);
		background: #fffdf9;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		flex-shrink: 0;
	}

	.mobile-cart-action {
		background: var(--color-brand-red);
		color: white;
		border: none;
		height: 44px;
		padding: 0 1rem;
		border-radius: var(--radius-md);
		font-weight: 750;
		font-size: 0.88rem;
		font-family: inherit;
		display: flex;
		align-items: center;
		justify-content: space-between;
		cursor: pointer;
		box-shadow: var(--shadow-xs);
		transition: background-color var(--transition-fast);
		box-sizing: border-box;
	}

	.mobile-cart-action:active {
		transform: scale(0.98);
	}

	.m-cart-left {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}

	.m-cart-left :global(.app-icon) {
		font-size: 1rem;
	}

	.m-cart-badge {
		background: rgba(255, 255, 255, 0.22);
		border: 1px solid rgba(255, 255, 255, 0.3);
		padding: 0.2rem 0.55rem;
		border-radius: var(--radius-full);
		font-size: 0.72rem;
		font-weight: 800;
		line-height: 1;
		white-space: nowrap;
	}

	.mobile-wa-action {
		background: #15803d;
		color: white;
		text-decoration: none;
		height: 44px;
		padding: 0 1rem;
		border-radius: var(--radius-md);
		font-weight: 750;
		font-size: 0.88rem;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		box-shadow: var(--shadow-xs);
		transition: background-color var(--transition-fast);
		box-sizing: border-box;
	}

	.mobile-wa-action:active {
		transform: scale(0.98);
	}

	/* Intermediate Desktop / Laptop Adjustments (961px - 1200px) */
	@media (max-width: 1200px) and (min-width: 961px) {
		.navbar-container {
			padding: 0.45rem 0.85rem;
			gap: 0.45rem;
		}
		.logo-frame {
			width: 36px;
			height: 36px;
		}
		.brand-link {
			gap: 0.45rem;
		}
		.brand-title {
			font-size: 0.98rem;
		}
		.brand-subtitle {
			font-size: 0.64rem;
		}
		.desktop-nav {
			gap: 0.1rem;
			padding: 0.15rem 0.25rem;
		}
		.nav-link {
			padding: 0.32rem 0.5rem;
			font-size: 0.78rem;
			gap: 0.25rem;
		}
		.nav-link :global(.app-icon) {
			font-size: 0.82rem;
		}
		.nav-actions {
			gap: 0.4rem;
		}
		.cart-toggle-btn {
			height: 38px;
			padding: 0 0.75rem;
			font-size: 0.8rem;
			gap: 0.35rem;
		}
	}

	/* Responsive Breakpoints */
	@media (max-width: 960px) {
		.top-announcement {
			display: none;
		}
		.desktop-nav {
			display: none;
		}
		.mobile-menu-btn {
			display: flex;
		}
		.cart-btn-label {
			display: none;
		}
		.cart-toggle-btn {
			padding: 0;
			width: 40px;
			height: 40px;
			justify-content: center;
			border-radius: var(--radius-sm);
		}
		.cart-toggle-btn .cart-badge-count {
			position: absolute;
			top: -6px;
			right: -6px;
			min-width: 19px;
			height: 19px;
			padding: 0 5px;
			font-size: 0.65rem;
			border: 2px solid #faf6f0;
		}
	}

	@media (max-width: 600px) {
		.top-announcement {
			display: none;
		}
		.navbar-container {
			padding: 0.5rem 0.85rem;
			gap: 0.5rem;
		}
		.brand-title {
			font-size: 1rem;
		}
		.brand-subtitle {
			display: none; /* Keep mobile header clean and avoid overflow */
		}
		.logo-frame {
			width: 36px;
			height: 36px;
		}
		.mobile-menu-btn,
		.cart-toggle-btn {
			width: 38px;
			height: 38px;
		}
	}

	@media (max-width: 380px) {
		.navbar-container {
			padding: 0.45rem 0.65rem;
		}
		.brand-title {
			font-size: 0.92rem;
		}
		.logo-frame {
			width: 32px;
			height: 32px;
		}
		.mobile-menu-btn,
		.cart-toggle-btn {
			width: 36px;
			height: 36px;
		}
	}

	@keyframes badgeBounce {
		0% {
			transform: scale(0.6);
		}
		60% {
			transform: scale(1.15);
		}
		100% {
			transform: scale(1);
		}
	}

	@keyframes livePulse {
		0% {
			transform: scale(0.95);
			box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
		}
		70% {
			transform: scale(1);
			box-shadow: 0 0 0 6px rgba(16, 185, 129, 0);
		}
		100% {
			transform: scale(0.95);
			box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
		}
	}
</style>
