<script>
	import { storeInfo } from '#lib/data/store-info.js';
	import AppIcon from '#lib/components/AppIcon.svelte';
</script>

<footer class="footer-wrapper">
	<div class="footer-container">
		<!-- Col 1: Brand Info -->
		<div class="footer-col brand-col">
			<a href="/" class="footer-brand" aria-label="Beranda Kedai Mie Mamaw">
				<div class="footer-logo-wrap">
					<img src="/logo-mamaw.png" alt="Kedai Mie Mamaw" class="footer-logo" />
				</div>
				<div>
					<h3 class="footer-title">{storeInfo.name}</h3>
					<p class="footer-tagline">{storeInfo.tagline}</p>
				</div>
			</a>
			<p class="footer-desc">
				Nikmati sensasi pedas gurih khas Kedai Mie Mamaw. Diracik dengan minyak cabai aromatik homemade,
				mie kenyal berkualitas, serta aneka topping wonton, bakso keju mercon, dan udang rambutan super renyah!
			</p>
			<div class="footer-badges">
				<span class="badge-item"><AppIcon name="shield-check" /> 100% Halal</span>
				<span class="badge-item"><AppIcon name="snowflake" /> Versi Frozen</span>
				<span class="badge-item"><AppIcon name="moped" /> ShopeeFood</span>
			</div>
		</div>

		<!-- Col 2: Jam Operasional -->
		<div class="footer-col">
			<h4 class="col-title">Jam Operasional</h4>
			<div class="schedule-box">
				<div class="schedule-item">
					<div class="sched-icon"><AppIcon name="clock" /></div>
					<div>
						<strong>Setiap Hari (Senin - Minggu)</strong>
						<p>{storeInfo.openingHours}</p>
					</div>
				</div>
				<div class="schedule-item">
					<div class="sched-icon"><AppIcon name="building-store" /></div>
					<div>
						<strong>Makan di Tempat &amp; Bungkus</strong>
						<p>Melayani Dine-in, Take Away &amp; Delivery</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Col 3: Hubungi Kami -->
		<div class="footer-col">
			<h4 class="col-title">Hubungi Kami</h4>
			<ul class="contact-list">
				<li>
					<AppIcon name="map-pin" />
					<span>{storeInfo.address}</span>
				</li>
				<li>
					<AppIcon name="brand-whatsapp" />
					<a href="https://wa.me/{storeInfo.whatsappNumber}" target="_blank" rel="noopener noreferrer">
						{storeInfo.displayPhone}
					</a>
				</li>
				<li>
					<AppIcon name="brand-tiktok" />
					<a href="{storeInfo.tiktokUrl}" target="_blank" rel="noopener noreferrer">
						{storeInfo.tiktokHandle}
					</a>
				</li>
			</ul>
		</div>
	</div>

	<!-- Bottom Copyright Bar -->
	<div class="footer-bottom">
		<div class="bottom-container">
			<p>© {new Date().getFullYear()} {storeInfo.name}. Semua hak cipta dilindungi.</p>
			<p class="built-with">
				Dibuat dengan rasa cinta untuk pencinta pedas nusantara • <strong style="color: #FFD166;">Kedai Mie Mamaw</strong>
			</p>
		</div>
	</div>
</footer>

<style>
	.footer-wrapper {
		background: #151211;
		color: #E7E5E4;
		padding-top: 4.5rem;
		border-top: 3px solid var(--color-brand-gold);
		position: relative;
	}

	.footer-container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 clamp(1.5rem, 4vw, 3.5rem) 3.5rem;
		display: grid;
		grid-template-columns: 1.35fr 1fr 1fr;
		gap: 2.75rem;
		width: 100%;
		box-sizing: border-box;
	}

	.footer-brand {
		display: flex;
		align-items: center;
		gap: 0.95rem;
		margin-bottom: 1.15rem;
		text-decoration: none;
		color: inherit;
	}

	.footer-logo-wrap {
		width: 52px;
		height: 52px;
		border-radius: 50%;
		background: var(--color-brand-gold-subtle);
		border: 2px solid var(--color-brand-gold);
		padding: 3px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.footer-logo {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: 50%;
	}

	.footer-title {
		font-family: var(--font-display);
		color: var(--color-brand-gold);
		font-size: 1.25rem;
		font-weight: 850;
		line-height: 1.2;
	}

	.footer-tagline {
		color: #A8A29E;
		font-size: 0.78rem;
		font-weight: 500;
	}

	.footer-desc {
		font-size: 0.88rem;
		line-height: 1.65;
		color: #A8A29E;
		margin-bottom: 1.35rem;
	}

	.footer-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem;
	}

	.badge-item {
		background: rgba(245, 158, 11, 0.12);
		color: var(--color-brand-gold);
		border: 1px solid rgba(245, 158, 11, 0.25);
		font-size: 0.75rem;
		font-weight: 700;
		padding: 0.35rem 0.75rem;
		border-radius: var(--radius-full);
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}

	.col-title {
		font-family: var(--font-display);
		color: #FFFDF9;
		font-size: 1.15rem;
		font-weight: 800;
		margin-bottom: 1.35rem;
		position: relative;
		padding-bottom: 0.65rem;
	}

	.col-title::after {
		content: '';
		position: absolute;
		bottom: 0;
		left: 0;
		width: 32px;
		height: 3px;
		background: var(--color-brand-red);
		border-radius: var(--radius-full);
	}

	.schedule-box {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}

	.schedule-item {
		display: flex;
		align-items: flex-start;
		gap: 0.85rem;
		font-size: 0.88rem;
	}

	.sched-icon {
		width: 34px;
		height: 34px;
		border-radius: var(--radius-sm);
		background: rgba(245, 158, 11, 0.15);
		color: var(--color-brand-gold);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.95rem;
		flex-shrink: 0;
	}

	.schedule-item strong {
		color: #FFFDF9;
		display: block;
		font-size: 0.88rem;
		margin-bottom: 0.15rem;
	}

	.schedule-item p {
		color: #A8A29E;
		margin: 0;
		font-size: 0.82rem;
		line-height: 1.45;
	}

	.contact-list {
		list-style: none;
		padding: 0;
		margin: 0 0 1.35rem 0;
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		font-size: 0.88rem;
	}

	.contact-list li {
		display: flex;
		align-items: flex-start;
		gap: 0.85rem;
		color: #A8A29E;
	}

	.contact-list li :global(.app-icon) {
		color: var(--color-brand-red);
		font-size: 1rem;
		margin-top: 0.2rem;
		flex-shrink: 0;
	}

	.contact-list a {
		color: #E7E5E4;
		text-decoration: none;
		font-weight: 600;
		transition: color var(--transition-fast);
	}

	.contact-list a:hover {
		color: var(--color-brand-gold);
	}

	.footer-bottom {
		border-top: 1px solid #26211E;
		padding: 1.65rem clamp(1.5rem, 4vw, 3.5rem);
		font-size: 0.82rem;
		color: #8C847E;
		background: #100E0D;
	}

	.bottom-container {
		max-width: 1200px;
		margin: 0 auto;
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.85rem;
	}

	/* RESPONSIVE */
	@media (max-width: 960px) {
		.footer-container {
			grid-template-columns: repeat(2, 1fr);
			gap: 2.25rem;
		}
		.brand-col {
			grid-column: 1 / -1;
		}
	}

	@media (max-width: 600px) {
		.footer-wrapper {
			padding-top: 3rem;
		}
		.footer-container {
			grid-template-columns: 1fr;
			padding: 0 1rem 2.25rem;
			gap: 1.85rem;
		}
		.bottom-container {
			flex-direction: column;
			text-align: center;
			gap: 0.5rem;
		}
	}
</style>