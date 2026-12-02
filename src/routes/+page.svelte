<script>
	import { fade } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { menuItems } from '#lib/data/menu.js';
	import { storeInfo } from '#lib/data/store-info.js';
	import { testimonials } from '#lib/data/testimonials.js';
	import { openImageModal, openOrderModal } from '#lib/stores/ui.js';
	import { formatRupiah } from '#lib/stores/cart.js';
	import MenuItemCard from '#lib/components/MenuItemCard.svelte';
	import AppIcon from '#lib/components/AppIcon.svelte';
	import DishSteamOverlay from '#lib/components/DishSteamOverlay.svelte';
	import {
		scrollReveal,
		heroEntrance,
		interactiveTilt,
		pressSpring,
		isReducedMotion,
		getTransitionDuration
	} from '#lib/utils/motion.js';

	// Top 4 favorites for "Menu Andalan" section
	const favoriteItems = menuItems
		.filter((item) => item.isFavorite)
		.slice(0, 4);

	// Curated 6 signature dishes cycling live inside the single 3D hero showcase card
	const heroShowcaseDishes = [
		...favoriteItems,
		...menuItems.filter(
			(item) =>
				!favoriteItems.some((f) => f.id === item.id) &&
				(item.id === 'mie-ramen' || item.id === 'bakso-urat-keju-chilli-oil')
		)
	];

	let activeDishIndex = $state(0);
	let heroPaused = $state(false);
	let activeHeroDish = $derived(heroShowcaseDishes[activeDishIndex] || favoriteItems[0]);

	function nextHeroDish() {
		activeDishIndex = (activeDishIndex + 1) % heroShowcaseDishes.length;
	}

	function prevHeroDish() {
		activeDishIndex = (activeDishIndex - 1 + heroShowcaseDishes.length) % heroShowcaseDishes.length;
	}

	$effect(() => {
		if (typeof window === 'undefined' || isReducedMotion() || heroPaused) return;
		const timer = setInterval(() => {
			activeDishIndex = (activeDishIndex + 1) % heroShowcaseDishes.length;
		}, 3800);
		return () => clearInterval(timer);
	});

	let showAllTestimonials = $state(false);
	let displayedTestimonials = $derived(
		showAllTestimonials ? testimonials : testimonials.slice(0, 3),
	);

	function toggleTestimonials() {
		showAllTestimonials = !showAllTestimonials;
	}
</script>

<svelte:head>
	<title>{storeInfo.name} - {storeInfo.tagline}</title>
	<meta name="description" content={storeInfo.description} />
	<meta
		property="og:title"
		content="{storeInfo.name} - {storeInfo.tagline}"
	/>
	<meta
		property="og:description"
		content="{storeInfo.promoTagline} {storeInfo.description}"
	/>
	<meta
		name="twitter:title"
		content="{storeInfo.name} - {storeInfo.tagline}"
	/>
	<meta
		name="twitter:description"
		content="{storeInfo.promoTagline} {storeInfo.description}"
	/>
</svelte:head>

<!-- HERO SECTION -->
<section class="hero-section">
	<div class="hero-container">
		<div class="hero-content">
			<div class="hero-heading-group" use:heroEntrance={{ delay: 0.08, y: 20 }}>
				<div class="hero-location-eyebrow">
					<span class="eyebrow-loc">
						<AppIcon name="map-pin" />
						<span>Gerbang Jayasampurna, Bekasi</span>
					</span>
					<span class="eyebrow-sep" aria-hidden="true">•</span>
					<span class="eyebrow-hours">Buka 09.00–21.00 WIB</span>
				</div>

				<p class="hero-brand-tagline">{storeInfo.tagline}</p>

				<h1 class="hero-title">
					Sensasi Pedas Gurih yang <span class="highlight-text"
						>Bikin Nagih!</span
					>
				</h1>
			</div>

			<div class="hero-body-group" use:heroEntrance={{ delay: 0.14, y: 20 }}>
				<p class="hero-description">
					Nikmati aneka olahan mie dengan racikan minyak cabai aromatik
					khas Mamaw, wonton chili oil lembut, bakso urat keju mercon
					lumer, dan udang rambutan super renyah. Bebas atur tingkat
					pedasmu dari <strong class="text-nowrap"
						>Level 1 sampai 10!</strong
					>
				</p>

				<div class="hero-cta-group">
					<a href="/menu" class="btn-hero-primary" use:pressSpring>
						<AppIcon name="tools-kitchen-2" />
						<span>Lihat Semua Menu</span>
					</a>
					<a
						href="https://wa.me/{storeInfo.whatsappNumber}?text=Halo%20Kedai%20Mie%20Mamaw,%20saya%20mau%20pesan"
						target="_blank"
						rel="noopener noreferrer"
						class="btn-hero-wa"
						use:pressSpring
					>
						<AppIcon name="brand-whatsapp" />
						<span>Pesan via WhatsApp</span>
					</a>
				</div>

				<!-- Quick stats bar -->
				<div class="hero-stats-bar">
					<div class="stat-item">
						<span class="stat-number">1-10</span>
						<span class="stat-label">Level Pedas</span>
					</div>
					<div class="stat-divider"></div>
					<div class="stat-item">
						<span class="stat-number">100%</span>
						<span class="stat-label">Halal &amp; Fresh</span>
					</div>
					<div class="stat-divider"></div>
					<div class="stat-item">
						<span class="stat-number">12rb-an</span>
						<span class="stat-label">Harga Bersahabat</span>
					</div>
					<div class="stat-divider"></div>
					<div class="stat-item">
						<span class="stat-number"
							>4.9 <AppIcon name="star-filled" class="stat-star" /></span
						>
						<span class="stat-label">Ratusan Ulasan</span>
					</div>
				</div>
			</div>
		</div>

		<!-- Hero Showcase Food Visual: Focused Single 3D Living Dish Card (Zero Overlap) -->
		<div
			class="hero-visual-stage"
			role="region"
			aria-label="Showcase Hidangan Favorit Kedai Mie Mamaw"
			onmouseenter={() => (heroPaused = true)}
			onmouseleave={() => (heroPaused = false)}
			onfocusin={() => (heroPaused = true)}
			onfocusout={() => (heroPaused = false)}
		>
			<div class="hero-3d-scene" use:heroEntrance={{ delay: 0.16, y: 24 }}>
				<!-- Interactive 3D tilt container with ambient resting 3D float -->
				<div class="hero-3d-card-stack" use:interactiveTilt={{ maxTilt: 8, scale: 1.02 }}>
					<!-- Subtle 3D stacked card edges peeking cleanly behind (no overlapping text/badges) -->
					<div class="deck-back-layer deck-layer-2" aria-hidden="true"></div>
					<div class="deck-back-layer deck-layer-1" aria-hidden="true"></div>

					<!-- Soft feathered upper vapor wisps drifting gracefully past top of dish frame -->
					<div class="hero-steam-layer" aria-hidden="true">
						<svg class="steam-svg wisp-1" viewBox="0 0 100 160" fill="none">
							<defs>
								<linearGradient id="heroSteam1" x1="0" y1="1" x2="0" y2="0">
									<stop offset="0%" stop-color="#FFFDF9" stop-opacity="0" />
									<stop offset="30%" stop-color="#FFF8EC" stop-opacity="0.72" />
									<stop offset="72%" stop-color="#FFFDF9" stop-opacity="0.38" />
									<stop offset="100%" stop-color="#FFFDF9" stop-opacity="0" />
								</linearGradient>
							</defs>
							<path d="M50 152 C20 118, 78 86, 42 46 C22 24, 48 10, 56 2" stroke="url(#heroSteam1)" stroke-width="20" stroke-linecap="round" />
						</svg>
						<svg class="steam-svg wisp-2" viewBox="0 0 100 160" fill="none">
							<defs>
								<linearGradient id="heroSteam2" x1="0" y1="1" x2="0" y2="0">
									<stop offset="0%" stop-color="#FFFDF9" stop-opacity="0" />
									<stop offset="30%" stop-color="#FFF8EC" stop-opacity="0.68" />
									<stop offset="72%" stop-color="#FFFDF9" stop-opacity="0.34" />
									<stop offset="100%" stop-color="#FFFDF9" stop-opacity="0" />
								</linearGradient>
							</defs>
							<path d="M46 154 C76 114, 20 80, 54 42 C72 22, 46 8, 38 2" stroke="url(#heroSteam2)" stroke-width="22" stroke-linecap="round" />
						</svg>
						<svg class="steam-svg wisp-3" viewBox="0 0 100 160" fill="none">
							<defs>
								<linearGradient id="heroSteam3" x1="0" y1="1" x2="0" y2="0">
									<stop offset="0%" stop-color="#FFFDF9" stop-opacity="0" />
									<stop offset="30%" stop-color="#FFF8EC" stop-opacity="0.64" />
									<stop offset="72%" stop-color="#FFFDF9" stop-opacity="0.3" />
									<stop offset="100%" stop-color="#FFFDF9" stop-opacity="0" />
								</linearGradient>
							</defs>
							<path d="M52 150 C26 116, 72 86, 44 48 C28 28, 52 12, 58 4" stroke="url(#heroSteam3)" stroke-width="18" stroke-linecap="round" />
						</svg>
					</div>

					<!-- Single Focused Hero Card -->
					<div class="food-card-frame">
						<button
							type="button"
							class="hero-food-trigger"
							onclick={() => openImageModal(activeHeroDish.image, activeHeroDish.name)}
							aria-label="Perbesar foto {activeHeroDish.name}"
							title="Klik untuk memperbesar foto"
						>
							{#key activeHeroDish.id}
								<img
									src={activeHeroDish.image}
									alt="{activeHeroDish.name} - Kedai Mie Mamaw"
									class="hero-food-img"
									fetchpriority="high"
									decoding="async"
									in:fade={{ duration: getTransitionDuration(300), easing: cubicOut }}
									out:fade={{ delay: getTransitionDuration(100), duration: getTransitionDuration(220) }}
								/>
							{/key}
						</button>

						<!-- Photo-integrated menu-aware vapor & warm oil/broth sheen -->
						<DishSteamOverlay category={activeHeroDish.category} id={activeHeroDish.id} size="hero" />

						<!-- Living glossy glaze sheen & depth shadow -->
						<div class="food-glaze-sweep" aria-hidden="true"></div>
						<div class="food-shine-overlay" aria-hidden="true"></div>

						<!-- Sleek in-card bottom dish caption + controls (no external clutter) -->
						<div class="hero-dish-ribbon">
							<div class="ribbon-text">
								<div class="ribbon-top-line">
									<span class="ribbon-badge-mini">
										<AppIcon name="flame" /> {activeHeroDish.badge || 'Favorit'}
									</span>
									<span class="ribbon-counter">{activeDishIndex + 1}/{heroShowcaseDishes.length}</span>
								</div>
								<strong>{activeHeroDish.name}</strong>
								<div class="ribbon-subline">
									<span class="ribbon-spicy">{activeHeroDish.spicyLevel}</span>
									<span class="ribbon-sep" aria-hidden="true">•</span>
									<span class="ribbon-price">{formatRupiah(activeHeroDish.price)}</span>
								</div>
							</div>

							<div class="ribbon-controls">
								<button
									type="button"
									class="ribbon-nav-btn"
									onclick={prevHeroDish}
									aria-label="Menu sebelumnya"
									title="Menu sebelumnya"
								>
									<AppIcon name="chevron-left" />
								</button>
								<button
									type="button"
									class="ribbon-nav-btn"
									onclick={nextHeroDish}
									aria-label="Menu berikutnya"
									title="Menu berikutnya"
								>
									<AppIcon name="chevron-right" />
								</button>
								<button
									type="button"
									class="ribbon-order-btn"
									onclick={() => openOrderModal(activeHeroDish)}
									aria-label="Pesan cepat {activeHeroDish.name}"
								>
									<AppIcon name="plus" /> Pesan
								</button>
							</div>

							<!-- Subtle progress line inside ribbon -->
							{#key `${activeDishIndex}-${heroPaused}`}
								<div class="ribbon-progress-track" aria-hidden="true">
									<div class="ribbon-progress-fill" class:paused={heroPaused}></div>
								</div>
							{/key}
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Subtle Indonesian Kedai Gingham Divider -->
<div class="gingham-strip" aria-hidden="true"></div>

<!-- KEUNGGULAN SECTION -->
<section id="tentang" class="features-section">
	<div class="section-container">
		<div class="section-header" use:scrollReveal>
			<span class="section-tag">RACIKAN KEDAI MAMAW</span>
			<h2 class="section-title">Keunggulan Kedai Mie Mamaw</h2>
			<p class="section-subtitle">
				Racikan bumbu rumahan, bahan segar pilihan harian, dan level pedas yang bisa disesuaikan selera.
			</p>
		</div>

		<div
			class="features-grid"
			use:scrollReveal={{ children: ".feature-card", staggerTime: 0.08 }}
		>
			<div class="feature-card">
				<div class="feature-icon">
					<AppIcon name="pepper" />
				</div>
				<h3>Level Pedas 1–10</h3>
				<p>
					Dari pedas ringan level 1 hingga level 10, tingkat kepedasan diracik langsung sesuai pesananmu.
				</p>
			</div>

			<div class="feature-card">
				<div class="feature-icon">
					<AppIcon name="chef-hat" />
				</div>
				<h3>Minyak Cabai Homemade</h3>
				<p>
					Diolah dengan racikan minyak cabai aromatik khas dapur Mamaw yang gurih, wangi, dan meresap.
				</p>
			</div>

			<div class="feature-card">
				<div class="feature-icon">
					<AppIcon name="shield-check" />
				</div>
				<h3>Bahan Segar &amp; Halal</h3>
				<p>
					Ayam, udang, dan bakso disiapkan fresh setiap hari secara higienis tanpa bahan pengawet.
				</p>
			</div>

			<div class="feature-card">
				<div class="feature-icon">
					<AppIcon name="bowl-chopsticks" />
				</div>
				<h3>Porsi Pas, Mulai 12 Ribu</h3>
				<p>
					Menu lengkap mulai dari Rp 12.000 dengan topping melimpah dan tersedia juga kemasan frozen.
				</p>
			</div>
		</div>
	</div>
</section>

<!-- MENU ANDALAN KAMI (FEATURED ITEMS) -->
<section id="menu" class="featured-menu-section">
	<div class="section-container">
		<div class="section-header" use:scrollReveal>
			<span class="section-tag">PILIHAN TERBAIK</span>
			<h2 class="section-title">Menu Andalan Paling Diburu</h2>
			<p class="section-subtitle">
				Deretan hidangan legendaris yang wajib kamu coba saat pertama
				kali pesan di Kedai Mie Mamaw.
			</p>
		</div>

		<div class="menu-grid">
			{#each favoriteItems as item (item.id)}
				<MenuItemCard {item} />
			{/each}
		</div>

		<div class="view-all-wrap">
			<a href="/menu" class="btn-view-all" use:pressSpring>
				<AppIcon name="tools-kitchen-2" />
				<span>Jelajahi Semua 10 Menu Lengkap</span>
				<AppIcon name="arrow-right" class="arrow-icon" />
			</a>
		</div>
	</div>
</section>

<!-- TESTIMONI SECTION -->
<section id="testimoni" class="testimonials-section">
	<div class="section-container">
		<div class="section-header" use:scrollReveal>
			<span class="section-tag">KATA PELANGGAN KAMI</span>
			<h2 class="section-title">Testimoni Pecinta Mie Mamaw</h2>
			<p class="section-subtitle">
				Bukan sekadar kata kami — simak kesan jujur dan pengalaman seru
				dari para pelanggan setia kami.
			</p>
		</div>

		<div
			class="testimonials-grid"
			use:scrollReveal={{
				children: ".testimonial-card",
				staggerTime: 0.08,
			}}
		>
			{#each displayedTestimonials as t (t.id)}
				<div class="testimonial-card">
					<div class="testi-header">
						<div class="testi-stars" aria-label="{t.rating} dari 5 bintang">
							{#each Array(t.rating) as _}
								<AppIcon name="star-filled" />
							{/each}
						</div>
					</div>

					<p class="testi-body">"{t.text}"</p>

					<div class="testi-author">
						<div class="author-details">
							<h4 class="author-name">{t.name}</h4>
							<span class="author-role">{t.role}</span>
						</div>
					</div>
				</div>
			{/each}
		</div>

		<div class="testi-toggle-wrap">
			<button
				type="button"
				class="btn-toggle-testi"
				onclick={toggleTestimonials}
				use:pressSpring
			>
				{#if showAllTestimonials}
					<span>Sembunyikan Sebagian</span>
					<AppIcon name="chevron-up" />
				{:else}
					<span>Lihat Semua Testimoni ({testimonials.length})</span>
					<AppIcon name="chevron-down" />
				{/if}
			</button>
		</div>
	</div>
</section>

<!-- LOKASI & JAM OPERASIONAL SECTION -->
<section id="lokasi" class="location-section">
	<div class="section-container">
		<div class="section-header" use:scrollReveal>
			<span class="section-tag">KUNJUNGI KAMI</span>
			<h2 class="section-title">Lokasi &amp; Jam Operasional</h2>
			<p class="section-subtitle">
				Mampir langsung untuk makan di tempat bersama teman atau pesan
				bungkus bawa pulang ke rumah.
			</p>
		</div>

		<div class="location-layout">
			<!-- Google Map Frame -->
			<div class="map-card" use:scrollReveal={{ delay: 0.1 }}>
				<div class="map-header-bar">
					<div class="map-pin-indicator">
						<AppIcon name="map-2" />
						<span>Google Maps Navigation</span>
					</div>
					<a
						href="https://maps.google.com/?q={encodeURIComponent(
							storeInfo.address,
						)}"
						target="_blank"
						rel="noopener noreferrer"
						class="map-external-link"
					>
						Buka di App <AppIcon name="external-link" />
					</a>
				</div>
				<iframe
					src={storeInfo.mapEmbedUrl}
					title="Peta Lokasi Kedai Mie Mamaw di Jayasampurna"
					allowfullscreen=""
					loading="lazy"
					class="map-iframe"
				></iframe>
			</div>

			<!-- Info Details Box -->
			<div class="info-card" use:scrollReveal={{ delay: 0.2 }}>
				<div class="info-card-header">
					<div class="info-logo-wrap">
						<img
							src="/logo-mamaw.png"
							alt="Kedai Mie Mamaw"
							class="info-logo"
						/>
					</div>
					<div>
						<h3 class="info-shop-title">{storeInfo.name}</h3>
						<span class="live-open-badge">
							<span class="open-dot"></span> Buka Setiap Hari (09.00
							- 21.00)
						</span>
					</div>
				</div>

				<div class="info-rows-list">
					<div class="info-row">
						<div class="row-icon-box">
							<AppIcon name="map-pin" />
						</div>
						<div class="row-text">
							<strong>Alamat Kedai</strong>
							<p>{storeInfo.address}</p>
						</div>
					</div>

					<div class="info-row">
						<div class="row-icon-box">
							<AppIcon name="clock" />
						</div>
						<div class="row-text">
							<strong>Jam Operasional</strong>
							<p>{storeInfo.openingHours}</p>
						</div>
					</div>

					<div class="info-row">
						<div class="row-icon-box">
							<AppIcon name="brand-whatsapp" />
						</div>
						<div class="row-text">
							<strong>WhatsApp Pemesanan</strong>
							<p>
								<a
									href="https://wa.me/{storeInfo.whatsappNumber}"
									target="_blank"
									rel="noopener noreferrer"
								>
									{storeInfo.displayPhone}
								</a>
							</p>
						</div>
					</div>

					<div class="info-row">
						<div class="row-icon-box">
							<AppIcon name="bowl-chopsticks" />
						</div>
						<div class="row-text">
							<strong>Layanan Lainnya</strong>
							<p>
								{storeInfo.shopeeFood} &amp; {storeInfo.frozenAvailable}
							</p>
						</div>
					</div>
				</div>

				<div class="info-action-buttons">
					<a
						href="https://wa.me/{storeInfo.whatsappNumber}?text=Halo%20Kedai%20Mie%20Mamaw,%20saya%20mau%20tanya%20arah%20lokasi%20dan%20pesan"
						target="_blank"
						rel="noopener noreferrer"
						class="btn-info-wa"
					>
						<AppIcon name="brand-whatsapp" />
						<span>Hubungi &amp; Pesan Sekarang</span>
					</a>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- BOTTOM CTA SECTION -->
<section class="cta-section">
	<div class="cta-banner-container" use:scrollReveal>
		<div class="cta-text-block">
			<h2 class="cta-headline">
				Lapar? Pesan Mie Mamaw Langsung dari Rumah
			</h2>
			<p class="cta-subtext">
				Pilih menu mie pedas, wonton, atau dimsum favoritmu ke keranjang, lalu kirim pesanan ke WhatsApp kami.
			</p>
		</div>
		<div class="cta-button-cluster">
			<a href="/menu" class="btn-banner-menu" use:pressSpring>
				<AppIcon name="tools-kitchen-2" />
				<span>Buka Menu Lengkap</span>
			</a>
			<a
				href="https://wa.me/{storeInfo.whatsappNumber}?text=Halo%20Kedai%20Mie%20Mamaw,%20saya%20mau%20pesan"
				target="_blank"
				rel="noopener noreferrer"
				class="btn-banner-wa"
				use:pressSpring
			>
				<AppIcon name="brand-whatsapp" />
				<span>Chat WhatsApp</span>
			</a>
		</div>
	</div>
</section>

<style>
	/* HERO SECTION */
	.hero-section {
		position: relative;
		background: #FAF6F0;
		padding: 4.5rem clamp(2rem, 5vw, 4.5rem) 5rem;
		overflow: hidden;
		border-bottom: 1px solid var(--color-brand-border);
	}

	.hero-container {
		max-width: 1200px;
		width: 100%;
		margin: 0 auto;
		display: grid;
		grid-template-columns: 1.15fr 0.85fr;
		align-items: center;
		gap: clamp(2rem, 3.5vw, 3.5rem);
		position: relative;
		z-index: 2;
		box-sizing: border-box;
	}

	.hero-content {
		display: flex;
		flex-direction: column;
		max-width: 620px;
	}

	.hero-location-eyebrow {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.45rem;
		font-size: 0.82rem;
		font-weight: 650;
		color: var(--color-brand-muted);
		margin-bottom: 0.85rem;
		width: fit-content;
		max-width: 100%;
	}

	.eyebrow-loc,
	.eyebrow-hours {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		white-space: nowrap;
	}

	.eyebrow-sep {
		opacity: 0.7;
	}

	.hero-location-eyebrow :global(.app-icon) {
		color: var(--color-brand-red);
		font-size: 0.92rem;
	}

	.hero-brand-tagline {
		font-family: var(--font-display);
		font-size: 0.92rem;
		font-weight: 700;
		font-style: italic;
		color: var(--color-brand-charcoal);
		letter-spacing: 0.02em;
		margin-bottom: 0.45rem;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.hero-brand-tagline::before {
		content: "";
		width: 22px;
		height: 2px;
		background: var(--color-brand-mustard);
		border-radius: 2px;
		flex-shrink: 0;
	}

	.hero-title {
		font-family: var(--font-display);
		font-size: clamp(1.75rem, 4vw, 3.25rem);
		font-weight: 900;
		color: var(--color-brand-dark);
		line-height: 1.18;
		letter-spacing: -0.8px;
		margin-bottom: 1.25rem;
		word-break: break-word;
	}

	.highlight-text {
		color: var(--color-brand-red);
		display: inline-block;
	}

	.hero-description {
		font-size: 1.05rem;
		color: var(--color-brand-charcoal);
		line-height: 1.7;
		margin-bottom: 2.25rem;
		max-width: 580px;
		text-wrap: pretty;
	}

	.text-nowrap {
		white-space: nowrap;
	}

	.hero-cta-group {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 1rem;
		margin-bottom: 2.5rem;
	}

	.btn-hero-primary {
		background: var(--color-brand-red);
		color: #ffffff;
		text-decoration: none;
		padding: 0.9rem 1.75rem;
		border-radius: var(--radius-sm);
		font-weight: 750;
		font-size: 0.98rem;
		font-family: inherit;
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		box-shadow: var(--shadow-sm);
		transition: background-color var(--transition-fast), transform var(--transition-fast);
		white-space: nowrap;
	}

	.btn-hero-primary:hover {
		background: var(--color-brand-red-hover);
		transform: translateY(-2px);
	}

	.btn-hero-wa {
		background: #15803d;
		color: #ffffff;
		text-decoration: none;
		padding: 0.9rem 1.75rem;
		border-radius: var(--radius-sm);
		font-weight: 750;
		font-size: 0.98rem;
		font-family: inherit;
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		box-shadow: var(--shadow-sm);
		transition: background-color var(--transition-fast), transform var(--transition-fast);
		white-space: nowrap;
	}

	.btn-hero-wa:hover {
		background: #166534;
		transform: translateY(-2px);
	}

	.hero-stats-bar {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		padding-top: 1.75rem;
		border-top: 1px solid var(--color-brand-border);
		flex-wrap: wrap;
	}

	.stat-item {
		display: flex;
		flex-direction: column;
	}

	.stat-number {
		font-family: var(--font-display);
		font-size: 1.55rem;
		font-weight: 850;
		color: var(--color-brand-red);
		line-height: 1.2;
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
	}

	:global(.stat-star) {
		color: var(--color-brand-gold);
		font-size: 1.15rem;
	}

	.stat-label {
		font-size: 0.8rem;
		color: var(--color-brand-muted);
		font-weight: 600;
	}

	.stat-divider {
		width: 1px;
		height: 36px;
		background: var(--color-brand-border);
	}

	/* Hero Food Visual Stage: Single Focused 3D Living Dish Card */
	.hero-visual-stage {
		position: relative;
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 2.25rem 1.75rem 1.5rem;
	}

	.hero-3d-scene {
		position: relative;
		z-index: 3;
		width: 100%;
		max-width: 410px;
		perspective: 1200px;
	}

	.hero-3d-card-stack {
		position: relative;
		width: 100%;
		transform-style: preserve-3d;
		animation: cardFloat3D 6.5s ease-in-out infinite;
	}

	.hero-3d-card-stack:hover {
		animation-play-state: paused;
	}

	/* Clean 3D physical card deck backing layers behind the 1 main card */
	.deck-back-layer {
		position: absolute;
		inset: 0;
		border-radius: var(--radius-xl);
		pointer-events: none;
		transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.deck-layer-1 {
		background: linear-gradient(135deg, #fffdf9 0%, #f8ebd6 100%);
		border: 1.5px solid rgba(245, 185, 66, 0.45);
		box-shadow: 0 18px 36px rgba(48, 35, 31, 0.14);
		transform: translate3d(14px, 10px, -28px) rotate(3.2deg);
		z-index: 1;
	}

	.deck-layer-2 {
		background: linear-gradient(135deg, #fdf3e2 0%, #f2d8c8 100%);
		border: 1px solid rgba(217, 35, 46, 0.22);
		box-shadow: 0 14px 28px rgba(48, 35, 31, 0.1);
		transform: translate3d(26px, 20px, -56px) rotate(6.2deg);
		z-index: 0;
	}

	.hero-3d-card-stack:hover .deck-layer-1 {
		transform: translate3d(20px, 12px, -32px) rotate(4.2deg);
	}

	.hero-3d-card-stack:hover .deck-layer-2 {
		transform: translate3d(36px, 24px, -64px) rotate(8deg);
	}

	.food-card-frame {
		position: relative;
		z-index: 3;
		width: 100%;
		aspect-ratio: 4 / 4.25;
		border-radius: var(--radius-xl);
		overflow: hidden;
		border: 3.5px solid rgba(255, 255, 255, 0.98);
		box-shadow:
			0 32px 64px -14px rgba(26, 22, 21, 0.36),
			0 0 0 1px rgba(245, 158, 11, 0.32);
		background: #FAF4E8;
		transform: translateZ(18px);
		transform-style: preserve-3d;
	}

	.hero-food-trigger {
		position: relative;
		width: 100%;
		height: 100%;
		padding: 0;
		border: none;
		background: none;
		cursor: zoom-in;
		display: block;
		overflow: hidden;
	}

	.hero-food-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		object-fit: cover;
		object-position: center;
		animation: subtleBreathe 6.8s ease-in-out infinite;
	}

	.food-glaze-sweep {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			115deg,
			transparent 22%,
			rgba(255, 253, 249, 0.28) 48%,
			transparent 72%
		);
		transform: translateX(-130%);
		animation: glazeSweep 5.6s ease-in-out infinite;
		pointer-events: none;
		z-index: 3;
	}

	.food-shine-overlay {
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, transparent 46%, rgba(22, 16, 14, 0.72) 100%);
		pointer-events: none;
		z-index: 3;
	}

	/* Soft feathered upper steam escaping top edge seamlessly */
	.hero-steam-layer {
		position: absolute;
		top: -32px;
		left: 10%;
		right: 10%;
		height: 170px;
		pointer-events: none;
		z-index: 6;
		transform: translateZ(36px);
		mask-image: linear-gradient(to top, transparent 0%, #000 28%, #000 72%, transparent 100%);
		-webkit-mask-image: linear-gradient(to top, transparent 0%, #000 28%, #000 72%, transparent 100%);
	}

	.steam-svg {
		position: absolute;
		bottom: 6px;
		width: 96px;
		height: 155px;
		filter: blur(7px) drop-shadow(0 2px 10px rgba(85, 48, 24, 0.16));
		opacity: 0;
		animation: steamRise 4.8s ease-in-out infinite;
	}

	.wisp-1 {
		left: 10%;
		animation-delay: -0.6s;
	}

	.wisp-2 {
		left: 36%;
		width: 108px;
		height: 165px;
		animation-duration: 5.2s;
		animation-delay: -2.1s;
	}

	.wisp-3 {
		left: 60%;
		animation-duration: 4.5s;
		animation-delay: -3.4s;
	}

	/* Clean In-Card Dish Info Ribbon & Carousel Controls */
	.hero-dish-ribbon {
		position: absolute;
		bottom: 12px;
		left: 12px;
		right: 12px;
		z-index: 5;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.65rem;
		background: rgba(24, 18, 16, 0.82);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		border: 1px solid rgba(255, 255, 255, 0.16);
		padding: 0.65rem 0.75rem 0.78rem 0.9rem;
		border-radius: var(--radius-md);
		color: #FFFFFF;
		overflow: hidden;
		transform: translateZ(28px);
		box-shadow: 0 12px 24px rgba(0, 0, 0, 0.28);
	}

	.ribbon-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
		text-align: left;
		flex: 1;
	}

	.ribbon-top-line {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		margin-bottom: 0.15rem;
	}

	.ribbon-badge-mini {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		background: rgba(217, 35, 46, 0.88);
		color: #FFFFFF;
		font-size: 0.63rem;
		font-weight: 800;
		text-transform: uppercase;
		letter-spacing: 0.4px;
		padding: 0.12rem 0.48rem;
		border-radius: var(--radius-full);
	}

	.ribbon-counter {
		font-size: 0.68rem;
		font-weight: 700;
		color: rgba(255, 253, 249, 0.68);
	}

	.ribbon-text strong {
		font-family: var(--font-display);
		font-size: 0.98rem;
		font-weight: 850;
		color: #FFFDF9;
		line-height: 1.2;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ribbon-subline {
		display: flex;
		align-items: center;
		gap: 0.28rem;
		min-width: 0;
		font-size: 0.72rem;
		color: var(--color-brand-gold);
		font-weight: 650;
		line-height: 1.25;
	}

	.ribbon-spicy {
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ribbon-sep {
		flex-shrink: 0;
		opacity: 0.75;
	}

	.ribbon-price {
		flex-shrink: 0;
		white-space: nowrap;
		font-weight: 800;
		color: #fffdf9;
	}

	.ribbon-controls {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-shrink: 0;
	}

	.ribbon-nav-btn {
		width: 30px;
		height: 30px;
		border-radius: var(--radius-sm);
		border: 1px solid rgba(255, 255, 255, 0.18);
		background: rgba(255, 255, 255, 0.1);
		color: #FFFDF9;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 0.72rem;
		cursor: pointer;
		transition: background var(--transition-fast), border-color var(--transition-fast);
	}

	.ribbon-nav-btn:hover {
		background: rgba(245, 185, 66, 0.28);
		border-color: var(--color-brand-gold);
	}

	.ribbon-order-btn {
		background: var(--color-brand-red);
		color: #FFFFFF;
		border: none;
		height: 30px;
		padding: 0 0.75rem;
		border-radius: var(--radius-sm);
		font-family: inherit;
		font-size: 0.78rem;
		font-weight: 800;
		display: inline-flex;
		align-items: center;
		gap: 0.32rem;
		cursor: pointer;
		flex-shrink: 0;
		transition: background var(--transition-fast), transform var(--transition-fast);
	}

	.ribbon-order-btn:hover {
		background: var(--color-brand-red-hover);
		transform: translateY(-1px);
	}

	.ribbon-progress-track {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		height: 3px;
		background: rgba(255, 255, 255, 0.12);
	}

	.ribbon-progress-fill {
		height: 100%;
		width: 0%;
		background: linear-gradient(90deg, var(--color-brand-gold), var(--color-brand-red));
		animation: dishTimer 3.8s linear forwards;
	}

	.ribbon-progress-fill.paused {
		animation-play-state: paused;
	}

	/* SECTION COMMON */
	.section-container {
		max-width: 1200px;
		width: 100%;
		margin: 0 auto;
		padding: 5.5rem clamp(2rem, 5vw, 4.5rem);
		box-sizing: border-box;
	}

	.section-header {
		text-align: center;
		max-width: 720px;
		margin: 0 auto 3.5rem;
	}

	.section-tag {
		font-size: 0.78rem;
		font-weight: 850;
		color: var(--color-brand-red);
		letter-spacing: 2px;
		text-transform: uppercase;
		display: block;
		margin-bottom: 0.5rem;
	}

	.section-title {
		font-family: var(--font-display);
		font-size: clamp(1.85rem, 3.8vw, 2.45rem);
		font-weight: 850;
		color: var(--color-brand-dark);
		line-height: 1.2;
		letter-spacing: -0.5px;
		margin-bottom: 0.85rem;
	}

	.section-subtitle {
		font-size: 1.02rem;
		color: var(--color-brand-muted);
		line-height: 1.65;
	}

	/* KEUNGGULAN SECTION */
	.features-section {
		background: #ffffff;
	}

	.features-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1.75rem;
	}

	.feature-card {
		background: #fffdf9;
		border: 1px solid var(--color-brand-border);
		border-top: 3px solid var(--color-brand-red);
		border-radius: var(--radius-md);
		padding: 1.85rem 1.5rem;
		display: flex;
		flex-direction: column;
		transition: transform var(--transition-fast), box-shadow var(--transition-fast);
		position: relative;
	}

	.feature-card:hover {
		transform: translateY(-4px);
		box-shadow: var(--shadow-md);
		background: #ffffff;
	}

	.feature-icon {
		width: 44px;
		height: 44px;
		border-radius: var(--radius-sm);
		background: #faf6f0;
		color: var(--color-brand-red);
		border: 1px solid var(--color-brand-border);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1.25rem;
		margin-bottom: 1.15rem;
	}

	.feature-card h3 {
		font-family: var(--font-display);
		font-size: 1.12rem;
		font-weight: 800;
		color: var(--color-brand-dark);
		line-height: 1.35;
		margin-bottom: 0.6rem;
	}

	.feature-card p {
		font-size: 0.88rem;
		color: var(--color-brand-muted);
		line-height: 1.6;
		margin: 0;
	}

	/* FEATURED MENU SECTION */
	.featured-menu-section {
		background: var(--color-brand-cream-light);
		border-top: 1px solid var(--color-brand-border);
		border-bottom: 1px solid var(--color-brand-border);
	}

	.menu-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1.75rem;
		margin-bottom: 3.5rem;
	}

	.view-all-wrap {
		text-align: center;
	}

	.btn-view-all {
		background: var(--color-brand-espresso);
		color: #ffffff;
		text-decoration: none;
		padding: 0.95rem 2.15rem;
		border-radius: var(--radius-sm);
		font-weight: 750;
		font-size: 0.98rem;
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		box-shadow: var(--shadow-sm);
		transition: background-color var(--transition-fast), transform var(--transition-fast);
	}

	.btn-view-all:hover {
		background: var(--color-brand-red);
		transform: translateY(-2px);
	}

	:global(.arrow-icon) {
		transition: transform var(--transition-fast);
	}

	.btn-view-all:hover :global(.arrow-icon) {
		transform: translateX(4px);
	}

	/* TESTIMONIALS SECTION */
	.testimonials-section {
		background: #ffffff;
	}

	.testimonials-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1.75rem;
		margin-bottom: 2.5rem;
	}

	.testimonial-card {
		background: #fffdf9;
		border: 1px solid var(--color-brand-border);
		border-radius: var(--radius-md);
		padding: 1.85rem 1.65rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		box-shadow: var(--shadow-xs);
		position: relative;
		transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
	}

	.testimonial-card:hover {
		border-color: #d6c5b3;
		box-shadow: var(--shadow-sm);
	}

	.testi-header {
		display: flex;
		align-items: center;
		margin-bottom: 0.95rem;
	}

	.testi-stars {
		color: #e09f24;
		font-size: 0.92rem;
		display: flex;
		gap: 0.22rem;
	}

	.testi-body {
		font-size: 0.94rem;
		color: var(--color-brand-charcoal);
		line-height: 1.65;
		margin-bottom: 1.35rem;
		flex-grow: 1;
	}

	.testi-author {
		display: flex;
		align-items: center;
		padding-top: 0.85rem;
		border-top: 1px solid var(--color-brand-border-subtle);
	}

	.author-details {
		display: flex;
		flex-direction: column;
	}

	.author-name {
		font-family: var(--font-display);
		font-size: 1rem;
		font-weight: 800;
		color: var(--color-brand-dark);
		margin: 0;
	}

	.author-role {
		font-size: 0.78rem;
		color: var(--color-brand-muted);
		font-weight: 500;
	}

	.testi-toggle-wrap {
		text-align: center;
	}

	.btn-toggle-testi {
		background: #ffffff;
		border: 2px solid var(--color-brand-red);
		color: var(--color-brand-red);
		padding: 0.75rem 1.85rem;
		border-radius: var(--radius-full);
		font-weight: 750;
		font-size: 0.92rem;
		font-family: inherit;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		transition: all var(--transition-fast);
	}

	.btn-toggle-testi:hover {
		background: var(--color-brand-red);
		color: #ffffff;
		box-shadow: var(--shadow-glow-red);
	}

	/* LOCATION & HOURS SECTION */
	.location-section {
		background: linear-gradient(180deg, #faf6f0 0%, #fffdf9 100%);
		border-top: 1px solid var(--color-brand-border);
	}

	.location-layout {
		display: grid;
		grid-template-columns: 1.15fr 0.85fr;
		gap: 2.25rem;
		align-items: stretch;
	}

	.map-card {
		border-radius: var(--radius-xl);
		overflow: hidden;
		box-shadow: var(--shadow-md);
		border: 1px solid var(--color-brand-border);
		background: #ffffff;
		display: flex;
		flex-direction: column;
		min-height: 420px;
	}

	.map-header-bar {
		padding: 0.85rem 1.25rem;
		background: #faf7f2;
		border-bottom: 1px solid var(--color-brand-border);
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.map-pin-indicator {
		font-size: 0.85rem;
		font-weight: 750;
		color: var(--color-brand-red);
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}

	.map-external-link {
		color: var(--color-brand-muted);
		font-size: 0.8rem;
		text-decoration: none;
		font-weight: 600;
		display: flex;
		align-items: center;
		gap: 0.35rem;
		transition: color var(--transition-fast);
	}

	.map-external-link:hover {
		color: var(--color-brand-red);
	}

	.map-iframe {
		width: 100%;
		height: 100%;
		min-height: 380px;
		border: none;
		flex-grow: 1;
		display: block;
	}

	.info-card {
		background: #ffffff;
		border-radius: var(--radius-xl);
		padding: 2.25rem;
		border: 1px solid var(--color-brand-border);
		box-shadow: var(--shadow-md);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.info-card-header {
		display: flex;
		align-items: center;
		gap: 1.1rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid var(--color-brand-border);
		margin-bottom: 1.5rem;
	}

	.info-logo-wrap {
		width: 54px;
		height: 54px;
		border-radius: 50%;
		background: var(--color-brand-gold-subtle);
		border: 2px solid var(--color-brand-gold);
		padding: 3px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.info-logo {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: 50%;
	}

	.info-shop-title {
		font-family: var(--font-display);
		font-size: 1.3rem;
		font-weight: 850;
		color: var(--color-brand-dark);
		margin: 0 0 0.25rem 0;
	}

	.live-open-badge {
		font-size: 0.78rem;
		color: var(--color-brand-green);
		font-weight: 750;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}

	.open-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--color-brand-green);
		box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
		animation: livePulse 2s infinite;
	}

	.info-rows-list {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
		margin-bottom: 2rem;
	}

	.info-row {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
	}

	.row-icon-box {
		width: 40px;
		height: 40px;
		border-radius: var(--radius-sm);
		background: var(--color-brand-gold-subtle);
		color: var(--color-brand-red);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1rem;
		flex-shrink: 0;
	}

	.row-text strong {
		display: block;
		font-size: 0.9rem;
		font-weight: 750;
		color: var(--color-brand-dark);
		margin-bottom: 0.2rem;
	}

	.row-text p {
		margin: 0;
		font-size: 0.86rem;
		color: var(--color-brand-muted);
		line-height: 1.45;
	}

	.row-text a {
		color: var(--color-brand-green);
		text-decoration: none;
		font-weight: 750;
	}

	.row-text a:hover {
		text-decoration: underline;
	}

	.info-action-buttons {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.btn-info-wa {
		background: #15803d;
		color: white;
		text-decoration: none;
		padding: 0.9rem 1.25rem;
		border-radius: var(--radius-sm);
		font-weight: 750;
		font-size: 0.95rem;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		transition: background-color var(--transition-fast);
	}

	.btn-info-wa:hover {
		background: #166534;
	}

	/* BOTTOM CTA SECTION */
	.cta-section {
		background: #fffdf9;
		padding: 4rem clamp(1.5rem, 4vw, 3.5rem) 5rem;
		position: relative;
	}

	.cta-banner-container {
		max-width: 1200px;
		margin: 0 auto;
		background: #241915;
		border: 1px solid #3d2d27;
		border-radius: var(--radius-lg);
		padding: 3.25rem 3.25rem;
		box-shadow: var(--shadow-lg);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 2.5rem;
		position: relative;
		z-index: 2;
	}

	.cta-text-block {
		max-width: 620px;
		position: relative;
		z-index: 2;
	}

	.cta-headline {
		font-family: var(--font-display);
		font-size: clamp(1.65rem, 3.2vw, 2.15rem);
		font-weight: 850;
		line-height: 1.25;
		margin-bottom: 0.65rem;
		color: #fffdf9;
	}

	.cta-subtext {
		font-size: 0.98rem;
		color: #d6cfc7;
		line-height: 1.65;
	}

	.cta-button-cluster {
		display: flex;
		align-items: center;
		gap: 0.85rem;
		flex-shrink: 0;
	}

	.btn-banner-menu {
		background: var(--color-brand-red);
		color: #ffffff;
		text-decoration: none;
		padding: 0.9rem 1.65rem;
		border-radius: var(--radius-sm);
		font-weight: 750;
		font-size: 0.95rem;
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		transition: background-color var(--transition-fast);
	}

	.btn-banner-menu:hover {
		background: var(--color-brand-red-hover);
	}

	.btn-banner-wa {
		background: #15803d;
		color: white;
		text-decoration: none;
		padding: 0.9rem 1.65rem;
		border-radius: var(--radius-sm);
		font-weight: 750;
		font-size: 0.95rem;
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		transition: background-color var(--transition-fast);
	}

	.btn-banner-wa:hover {
		background: #166534;
	}

	/* RESPONSIVE DESIGN */
	@media (max-width: 1100px) {
		.features-grid {
			grid-template-columns: repeat(2, 1fr);
		}
		.menu-grid {
			grid-template-columns: repeat(2, 1fr);
		}
		.testimonials-grid {
			grid-template-columns: repeat(2, 1fr);
		}
		.cta-banner-container {
			flex-direction: column;
			text-align: center;
			padding: 3rem 2rem;
		}
		.cta-button-cluster {
			justify-content: center;
		}
	}

	@media (max-width: 960px) {
		.hero-container {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
			gap: 1.75rem;
		}
		.hero-content {
			display: contents;
		}
		.hero-heading-group {
			order: 1;
			width: 100%;
			max-width: 620px;
		}
		.hero-visual-stage {
			order: 2;
			width: 100%;
			padding: 0.6rem 1rem 0.85rem;
		}
		.hero-body-group {
			order: 3;
			width: 100%;
			max-width: 620px;
		}
		.hero-title {
			margin-bottom: 0;
		}
		.hero-location-eyebrow {
			margin-left: auto;
			margin-right: auto;
			justify-content: center;
		}
		.hero-brand-tagline {
			justify-content: center;
			margin-left: auto;
			margin-right: auto;
		}
		.hero-description {
			margin-left: auto;
			margin-right: auto;
		}
		.hero-cta-group {
			justify-content: center;
		}
		.hero-stats-bar {
			justify-content: center;
		}
		.location-layout {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 640px) {
		.hero-section {
			padding: 1.65rem 1rem 2.5rem;
		}
		.hero-container {
			gap: 1.25rem;
		}
		.hero-location-eyebrow {
			font-size: 0.74rem;
			margin-bottom: 0.55rem;
		}
		.hero-title {
			font-size: clamp(1.65rem, 6.2vw, 2.05rem);
			margin-bottom: 0;
		}
		.hero-description {
			font-size: 0.92rem;
			margin-bottom: 1.25rem;
		}
		.hero-cta-group {
			flex-direction: column;
			width: 100%;
			gap: 0.65rem;
			margin-bottom: 1.5rem;
		}
		.btn-hero-primary,
		.btn-hero-wa {
			width: 100%;
			justify-content: center;
			padding: 0.82rem 1.25rem;
		}
		.hero-stats-bar {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 0.65rem;
			padding-top: 1.15rem;
			width: 100%;
		}
		.stat-item {
			background: #ffffff;
			border: 1px solid var(--color-brand-border);
			border-radius: var(--radius-sm);
			padding: 0.6rem 0.5rem;
			box-shadow: var(--shadow-xs);
			align-items: center;
		}
		.stat-divider {
			display: none;
		}
		.hero-visual-stage {
			padding: 0.5rem 0.65rem 0.75rem;
		}
		.hero-3d-scene {
			max-width: 340px;
		}
		.deck-layer-1 {
			transform: translate3d(8px, 6px, -20px) rotate(2.5deg);
		}
		.deck-layer-2 {
			transform: translate3d(15px, 12px, -40px) rotate(4.8deg);
		}
		.food-card-frame {
			border-radius: var(--radius-lg);
			aspect-ratio: 4 / 3.85;
		}
		.hero-steam-layer {
			top: -22px;
			height: 145px;
		}
		.steam-svg {
			width: 72px;
			height: 125px;
			filter: blur(5.5px) drop-shadow(0 2px 8px rgba(85, 48, 24, 0.14));
		}
		.hero-dish-ribbon {
			bottom: 8px;
			left: 8px;
			right: 8px;
			gap: 0.4rem;
			padding: 0.45rem 0.55rem 0.58rem;
		}
		.ribbon-top-line {
			gap: 0.35rem;
		}
		.ribbon-badge-mini {
			font-size: 0.56rem;
			padding: 0.1rem 0.38rem;
			white-space: nowrap;
		}
		.ribbon-counter {
			font-size: 0.62rem;
		}
		.ribbon-text strong {
			font-size: 0.85rem;
		}
		.ribbon-subline {
			font-size: 0.66rem;
		}
		.ribbon-controls {
			gap: 0.25rem;
		}
		.ribbon-nav-btn {
			width: 26px;
			height: 26px;
			font-size: 0.66rem;
		}
		.ribbon-order-btn {
			height: 26px;
			padding: 0 0.55rem;
			font-size: 0.72rem;
			gap: 0.25rem;
		}
		.section-container {
			padding: 3rem 1rem;
			width: 100%;
			box-sizing: border-box;
		}
		.section-header {
			margin-bottom: 2rem;
		}
		.section-subtitle {
			font-size: 0.92rem;
		}
		.features-grid {
			grid-template-columns: 1fr;
			gap: 1.25rem;
			width: 100%;
			box-sizing: border-box;
		}
		.feature-card {
			padding: 1.6rem 1.25rem;
		}
		.menu-grid {
			grid-template-columns: 1fr;
			gap: 1.5rem;
			width: 100%;
			box-sizing: border-box;
			margin-bottom: 2.25rem;
		}
		.btn-view-all {
			width: 100%;
			max-width: 100%;
			box-sizing: border-box;
			justify-content: center;
			padding: 0.95rem 1.25rem;
			font-size: 0.95rem;
		}
		.testimonials-grid {
			grid-template-columns: 1fr;
			gap: 1.25rem;
			width: 100%;
			box-sizing: border-box;
			margin-bottom: 2rem;
		}
		.testimonial-card {
			padding: 1.6rem 1.25rem;
		}
		.btn-toggle-testi {
			width: 100%;
			max-width: 320px;
			box-sizing: border-box;
			justify-content: center;
		}
		.location-layout {
			grid-template-columns: 1fr;
			gap: 1.5rem;
			width: 100%;
			box-sizing: border-box;
		}
		.map-card {
			min-height: 280px;
		}
		.map-iframe {
			min-height: 240px;
		}
		.info-card {
			padding: 1.5rem 1.15rem;
		}
		.info-rows-list {
			gap: 0.9rem;
			margin-bottom: 1.5rem;
		}
		.cta-section {
			padding: 2.5rem 1rem 3.5rem;
		}
		.cta-banner-container {
			padding: 2.25rem 1.25rem;
			border-radius: 20px;
		}
		.cta-button-cluster {
			flex-direction: column;
			width: 100%;
		}
		.btn-banner-menu,
		.btn-banner-wa {
			width: 100%;
			justify-content: center;
		}
	}

	@media (max-width: 440px) {
		.hero-location-eyebrow {
			flex-direction: column;
			gap: 0.12rem;
			font-size: 0.75rem;
		}
		.eyebrow-sep {
			display: none;
		}
	}

	@media (max-width: 380px) {
		.hero-location-eyebrow {
			font-size: 0.73rem;
		}
		.hero-stats-bar {
			gap: 0.5rem;
		}
		.stat-item {
			padding: 0.5rem 0.35rem;
		}
		.stat-number {
			font-size: 1.25rem;
		}
		.stat-label {
			font-size: 0.72rem;
		}
		.cta-banner-container {
			padding: 1.75rem 1rem;
		}
	}

	@keyframes cardFloat3D {
		0%, 100% {
			transform: perspective(1200px) rotateX(1deg) rotateY(-2.5deg) translateY(0px);
		}
		50% {
			transform: perspective(1200px) rotateX(-1.5deg) rotateY(2.5deg) translateY(-9px);
		}
	}

	@keyframes dishTimer {
		from {
			width: 0%;
		}
		to {
			width: 100%;
		}
	}

	@keyframes steamRise {
		0% {
			opacity: 0;
			transform: translateY(24px) translateX(-4px) scale(0.72);
		}
		22% {
			opacity: 0.92;
		}
		60% {
			opacity: 0.68;
			transform: translateY(-42px) translateX(10px) scale(1.18);
		}
		100% {
			opacity: 0;
			transform: translateY(-96px) translateX(-8px) scale(1.48);
		}
	}

	@keyframes subtleBreathe {
		0%, 100% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.03);
		}
	}

	@keyframes glazeSweep {
		0%, 60% {
			transform: translateX(-130%);
		}
		85%, 100% {
			transform: translateX(130%);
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
