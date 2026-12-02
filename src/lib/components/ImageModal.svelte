<script>
	import { fade, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { imageModal, closeImageModal } from '#lib/stores/ui.js';
	import { getTransitionDuration, focusOnMount } from '#lib/utils/motion.js';
	import AppIcon from '#lib/components/AppIcon.svelte';

	function handleClose() {
		closeImageModal();
	}

	function handleOverlayClick(e) {
		if (e.target === e.currentTarget) {
			handleClose();
		}
	}

	function handleKeydown(e) {
		if (e.key === 'Escape' && $imageModal.isOpen) {
			handleClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if $imageModal.isOpen}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		class="image-modal-overlay"
		onclick={handleOverlayClick}
		role="dialog"
		aria-modal="true"
		aria-label="Preview Foto {$imageModal.title || 'Menu Kedai Mie Mamaw'}"
		tabindex="-1"
		transition:fade={{ duration: getTransitionDuration(200) }}
		use:focusOnMount
	>
		<button
			type="button"
			class="close-lightbox"
			onclick={handleClose}
			aria-label="Tutup preview gambar"
			title="Tutup (Esc)"
		>
			<AppIcon name="x" />
		</button>

		<div
			class="image-modal-content"
			transition:scale={{ start: 0.94, duration: getTransitionDuration(260), easing: cubicOut }}
		>
			<div class="image-frame">
				<img
					src={$imageModal.src}
					alt={$imageModal.title || 'Foto Menu Kedai Mie Mamaw'}
					class="lightbox-image"
				/>
			</div>
			{#if $imageModal.title}
				<div class="image-caption">
					<h3>{$imageModal.title}</h3>
					<span class="caption-hint">Menu Otentik Kedai Mie Mamaw</span>
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.image-modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(26, 22, 21, 0.94);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		z-index: 3000;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
	}

	.close-lightbox {
		position: absolute;
		top: calc(20px + env(safe-area-inset-top, 0px));
		right: 20px;
		background: rgba(255, 255, 255, 0.15);
		border: 1px solid rgba(255, 255, 255, 0.25);
		color: white;
		font-size: 1.35rem;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition: all var(--transition-fast);
		z-index: 10;
	}

	.close-lightbox:hover {
		background: var(--color-brand-red);
		border-color: var(--color-brand-red);
		transform: scale(1.08);
	}

	.image-modal-content {
		max-width: 90vw;
		max-height: 88vh;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.image-frame {
		border-radius: var(--radius-lg);
		overflow: hidden;
		box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6);
		border: 2px solid rgba(245, 158, 11, 0.4);
		background: #1A1615;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.lightbox-image {
		max-width: 100%;
		max-height: 75vh;
		object-fit: contain;
		display: block;
	}

	.image-caption {
		margin-top: 1.25rem;
		color: white;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}

	.image-caption h3 {
		font-family: var(--font-display);
		font-size: 1.35rem;
		font-weight: 850;
		color: var(--color-brand-gold);
		margin: 0;
	}

	.caption-hint {
		font-size: 0.78rem;
		color: #A8A29E;
	}
</style>