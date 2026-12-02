<script>
	import { page } from '$app/state';
	import { storeInfo } from '#lib/data/store-info.js';
	import { isCartOpen, isMobileMenuOpen, orderModal, imageModal } from '#lib/stores/ui.js';
	import Navbar from "#lib/components/Navbar.svelte";
	import Footer from "#lib/components/Footer.svelte";
	import CartDrawer from "#lib/components/CartDrawer.svelte";
	import OrderModal from "#lib/components/OrderModal.svelte";
	import ImageModal from "#lib/components/ImageModal.svelte";
	import Toast from "#lib/components/Toast.svelte";

	let { children } = $props();

	let siteOrigin = $derived((storeInfo.siteUrl || page.url.origin).replace(/\/$/, ''));
	let canonicalUrl = $derived(
		`${siteOrigin}${page.url.pathname === '/' ? '' : page.url.pathname}`
	);
	let ogImageUrl = $derived(`${siteOrigin}/og-mamaw.png`);

	$effect(() => {
		if (typeof document !== 'undefined') {
			const hasOverlay = $isCartOpen || $isMobileMenuOpen || $orderModal.isOpen || $imageModal.isOpen;
			document.body.style.overflow = hasOverlay ? 'hidden' : '';
		}
		return () => {
			if (typeof document !== 'undefined') {
				document.body.style.overflow = '';
			}
		};
	});
</script>

<svelte:head>
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={storeInfo.name} />
	<meta property="og:locale" content="id_ID" />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={ogImageUrl} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Kedai Mie Mamaw - A Taste of Home, Served with Love" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content={ogImageUrl} />
	<meta name="twitter:image:alt" content="Kedai Mie Mamaw - Sensasi Pedas Gurih yang Bikin Nagih!" />
</svelte:head>

<div class="app-layout">
	<Navbar />
	<main class="main-content">
		{@render children()}
	</main>
	<Footer />

	<!-- Global interactive overlays -->
	<CartDrawer />
	<OrderModal />
	<ImageModal />
	<Toast />
</div>

<style>
	:global(:root) {
		/* MAMAW Kitchen Notes Brand Color Palette */
		--color-brand-red: #D9232E;          /* MAMAW Tomato Red */
		--color-brand-red-hover: #BF1B25;
		--color-brand-red-dark: #91121A;
		--color-brand-red-subtle: #FDF2F2;
		--color-brand-red-glow: rgba(217, 35, 46, 0.28);

		--color-brand-cream: #FAF6F0;        /* Warm Ivory */
		--color-brand-cream-light: #FFFDF9;
		--color-brand-surface: #FFFFFF;
		--color-brand-border: #EFE6D8;
		--color-brand-border-subtle: #F5EFE6;

		--color-brand-mustard: #F5B942;      /* Honey Mustard */
		--color-brand-mustard-hover: #E5A830;
		--color-brand-mustard-subtle: #FEF8EC;
		--color-brand-mustard-glow: rgba(245, 185, 66, 0.28);

		--color-brand-espresso: #30231F;     /* Deep Espresso */
		--color-brand-dark: #30231F;
		--color-brand-dark-soft: #44342E;
		--color-brand-charcoal: #5C4A42;
		--color-brand-muted: #7E6E66;
		--color-brand-subtle: #A89C94;

		--color-brand-sage: #84977A;         /* Sage Green */
		--color-brand-sage-hover: #6E8264;
		--color-brand-sage-subtle: #F1F4EE;
		--color-brand-sage-glow: rgba(132, 151, 122, 0.28);

		--color-brand-peach: #F2D8C8;        /* Soft Peach */
		--color-brand-peach-subtle: #FCF4EE;

		--color-brand-gold: var(--color-brand-mustard);
		--color-brand-gold-hover: var(--color-brand-mustard-hover);
		--color-brand-gold-subtle: var(--color-brand-mustard-subtle);
		--color-brand-gold-light: #FDF1D8;
		--color-brand-gold-glow: var(--color-brand-mustard-glow);

		--color-brand-green: #00A859;        /* WhatsApp / Success */
		--color-brand-green-hover: #008F4C;
		--color-brand-green-subtle: #E8F8F0;
		--color-brand-green-glow: rgba(0, 168, 89, 0.28);

		/* Legacy Aliases for seamless backward compatibility */
		--merah: var(--color-brand-red);
		--merah-gelap: var(--color-brand-red-hover);
		--kuning: var(--color-brand-mustard);
		--kuning-muda: var(--color-brand-gold-light);
		--putih: var(--color-brand-cream);
		--hitam: var(--color-brand-espresso);
		--abu: var(--color-brand-muted);
		--abu-muda: #F5EFE6;

		/* Signature Pattern: Warm Gingham Tablecloth */
		--pattern-gingham: repeating-linear-gradient(45deg, rgba(217, 35, 46, 0.04) 0px, rgba(217, 35, 46, 0.04) 8px, transparent 8px, transparent 16px);
		--pattern-gingham-subtle: linear-gradient(90deg, rgba(217, 35, 46, 0.028) 50%, transparent 50%), linear-gradient(rgba(217, 35, 46, 0.028) 50%, transparent 50%);

		/* Typography Tokens */
		--font-display: "Outfit", "Poppins", -apple-system, sans-serif;
		--font-body: "Plus Jakarta Sans", "Poppins", -apple-system,
			BlinkMacSystemFont, sans-serif;

		/* Grounded Shadow System (Craft Culinary, No Neon Glows) */
		--shadow-xs: 0 1px 2px rgba(48, 35, 31, 0.05);
		--shadow-sm: 0 2px 8px rgba(48, 35, 31, 0.07);
		--shadow-md: 0 6px 18px rgba(48, 35, 31, 0.09);
		--shadow-lg: 0 12px 28px rgba(48, 35, 31, 0.12);
		--shadow-xl: 0 20px 40px rgba(48, 35, 31, 0.15);
		--shadow-float: 0 14px 30px -10px rgba(48, 35, 31, 0.18);
		--shadow-glow-red: 0 4px 12px rgba(48, 35, 31, 0.16);
		--shadow-glow-gold: 0 4px 12px rgba(48, 35, 31, 0.14);
		--shadow-glow-green: 0 4px 12px rgba(48, 35, 31, 0.15);

		/* Border Radius Hierarchy */
		--radius-xs: 6px;
		--radius-sm: 10px;
		--radius-md: 16px;
		--radius-lg: 22px;
		--radius-xl: 30px;
		--radius-full: 9999px;

		/* Smooth Transitions */
		--transition-fast: 0.15s cubic-bezier(0.4, 0, 0.2, 1);
		--transition-normal: 0.25s cubic-bezier(0.4, 0, 0.2, 1);
		--transition-smooth: 0.35s cubic-bezier(0.165, 0.84, 0.44, 1);
		--transition-spring: 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275);
		--transition: var(--transition-smooth);
	}

	:global(*) {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
		-webkit-tap-highlight-color: transparent;
	}

	:global(html) {
		scroll-behavior: smooth;
		scrollbar-gutter: stable;
		width: 100%;
		max-width: 100vw;
		overflow-x: clip;
	}

	:global(body) {
		font-family: var(--font-body);
		background-color: var(--color-brand-cream);
		color: var(--color-brand-espresso);
		line-height: 1.6;
		width: 100%;
		max-width: 100vw;
		overflow-x: clip;
		position: relative;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
		text-rendering: optimizeLegibility;
	}
	:global(.mamaw-stamp) {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 0.72rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		padding: 4px 10px;
		border-radius: 6px;
		border: 1.5px dashed currentColor;
		line-height: 1.2;
		background: rgba(255, 255, 255, 0.75);
		backdrop-filter: blur(4px);
	}

	:global(.kitchen-tape-label) {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 0.75rem;
		letter-spacing: 0.04em;
		color: var(--color-brand-espresso);
		background: #FFF9EE;
		border-left: 3px solid var(--color-brand-red);
		padding: 5px 12px;
		border-radius: 4px;
		box-shadow: 0 2px 6px rgba(48, 35, 31, 0.06);
	}

	:global(.gingham-strip) {
		height: 6px;
		width: 100%;
		background-color: var(--color-brand-cream);
		background-image: 
			linear-gradient(90deg, rgba(217, 35, 46, 0.12) 50%, transparent 50%),
			linear-gradient(rgba(217, 35, 46, 0.12) 50%, transparent 50%);
		background-size: 12px 12px;
	}

	/* Refined Custom Scrollbar */
	:global(::-webkit-scrollbar) {
		width: 10px;
		height: 10px;
	}

	:global(::-webkit-scrollbar-track) {
		background: #f5efe6;
	}

	:global(::-webkit-scrollbar-thumb) {
		background: #d9cec1;
		border-radius: 9999px;
		border: 2px solid #f5efe6;
	}

	:global(::-webkit-scrollbar-thumb:hover) {
		background: var(--color-brand-gold);
	}

	/* Text Selection Styling */
	:global(::selection) {
		background: #fee2e2;
		color: var(--color-brand-red);
	}

	/* Accessibility Focus Rings */
	:global(:focus-visible) {
		outline: 2px solid var(--color-brand-red);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		:global(*),
		:global(*::before),
		:global(*::after) {
			animation-duration: 0.01ms !important;
			animation-iteration-count: 1 !important;
			transition-duration: 0.01ms !important;
			scroll-behavior: auto !important;
		}
	}

	.app-layout {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background: var(--color-brand-cream-light);
		position: relative;
		width: 100%;
		max-width: 100vw;
		overflow-x: clip;
	}

	.main-content {
		flex: 1;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 100vw;
		overflow-x: clip;
	}
</style>
