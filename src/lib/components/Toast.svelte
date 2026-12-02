<script>
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { toast, isCartOpen } from '#lib/stores/ui.js';
	import { getTransitionDuration } from '#lib/utils/motion.js';
</script>

{#if $toast.isVisible && !$isCartOpen}
	<div
		class="toast-wrapper {$toast.type}"
		role="status"
		aria-live="polite"
		transition:fly={{ y: 16, duration: getTransitionDuration(220), easing: cubicOut }}
	>
		<span class="toast-dot"></span>
		<span class="toast-text">{$toast.message}</span>
	</div>
{/if}

<style>
	.toast-wrapper {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 3500;
		background: #ffffff;
		color: var(--color-brand-espresso);
		padding: 0.75rem 1.15rem;
		border-radius: var(--radius-sm);
		display: flex;
		align-items: center;
		gap: 0.65rem;
		box-shadow: 0 8px 24px rgba(48, 35, 31, 0.14);
		font-size: 0.88rem;
		font-weight: 600;
		max-width: min(90vw, 380px);
		border: 1px solid var(--color-brand-border);
	}

	.toast-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex-shrink: 0;
		background: var(--color-brand-espresso);
	}

	.toast-wrapper.success {
		border-left: 3px solid #15803d;
	}

	.toast-wrapper.success .toast-dot {
		background: #15803d;
	}

	.toast-wrapper.warning {
		border-left: 3px solid var(--color-brand-red);
	}

	.toast-wrapper.warning .toast-dot {
		background: var(--color-brand-red);
	}

	.toast-wrapper.info {
		border-left: 3px solid #0369a1;
	}

	.toast-wrapper.info .toast-dot {
		background: #0369a1;
	}

	.toast-text {
		line-height: 1.4;
		color: var(--color-brand-espresso);
	}

	@media (max-width: 600px) {
		.toast-wrapper {
			bottom: 84px;
			left: 1rem;
			right: 1rem;
			max-width: calc(100% - 2rem);
			margin: 0 auto;
		}
	}
</style>
