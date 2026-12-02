import { animate, inView, press, scroll, stagger } from 'motion';

/**
 * Check if user prefers reduced motion
 */
export function isReducedMotion() {
	if (typeof window === 'undefined') return false;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Duration helper that honors prefers-reduced-motion for Svelte transitions
 * @param {number} ms
 */
export function getTransitionDuration(ms) {
	return isReducedMotion() ? 0 : ms;
}

/**
 * Safely stops a Motion animation playback handle if present
 * @param {any} controls
 */
function stopControls(controls) {
	try {
		if (controls && typeof controls.stop === 'function') {
			controls.stop();
		}
	} catch {
		// Ignore cleanup errors on already-finished animations
	}
}

/**
 * Svelte action: scrollReveal
 * Reveals an element or its children smoothly once when scrolled into view.
 */
export function scrollReveal(node, options = {}) {
	if (typeof window === 'undefined') return;

	if (isReducedMotion()) {
		node.style.opacity = '1';
		node.style.transform = 'none';
		return;
	}

	const {
		delay = 0,
		duration = 0.6,
		y = 20,
		children = null,
		staggerTime = 0.07
	} = options;

	let activeControls = null;
	let stopObserver = null;
	let hasRevealed = false;

	if (children) {
		const targets = node.querySelectorAll(children);
		if (targets.length === 0) return;

		targets.forEach((el) => {
			el.style.opacity = '0';
			el.style.transform = `translateY(${y}px)`;
			el.style.willChange = 'transform, opacity';
		});

		stopObserver = inView(
			node,
			() => {
				if (hasRevealed) return;
				hasRevealed = true;
				activeControls = animate(
					targets,
					{ opacity: [0, 1], transform: [`translateY(${y}px)`, 'translateY(0px)'] },
					{
						delay: stagger(staggerTime, { start: delay }),
						duration,
						easing: [0.16, 1, 0.3, 1]
					}
				);
				activeControls.then(() => {
					targets.forEach((el) => {
						el.style.willChange = 'auto';
						el.style.transform = '';
					});
				});
				if (typeof stopObserver === 'function') stopObserver();
			},
			{ margin: '-30px 0px -30px 0px' }
		);

		return {
			destroy() {
				if (typeof stopObserver === 'function') stopObserver();
				stopControls(activeControls);
			}
		};
	} else {
		node.style.opacity = '0';
		node.style.transform = `translateY(${y}px)`;
		node.style.willChange = 'transform, opacity';

		stopObserver = inView(
			node,
			() => {
				if (hasRevealed) return;
				hasRevealed = true;
				activeControls = animate(
					node,
					{ opacity: [0, 1], transform: [`translateY(${y}px)`, 'translateY(0px)'] },
					{
						delay,
						duration,
						easing: [0.16, 1, 0.3, 1]
					}
				);
				activeControls.then(() => {
					node.style.willChange = 'auto';
					node.style.transform = '';
				});
				if (typeof stopObserver === 'function') stopObserver();
			},
			{ margin: '-30px 0px -30px 0px' }
		);

		return {
			destroy() {
				if (typeof stopObserver === 'function') stopObserver();
				stopControls(activeControls);
			}
		};
	}
}

/**
 * Svelte action: heroEntrance
 * Smooth editorial entrance on initial page load with clean teardown.
 */
export function heroEntrance(node, options = {}) {
	if (typeof window === 'undefined') return;

	if (isReducedMotion()) {
		node.style.opacity = '1';
		node.style.transform = 'none';
		return;
	}

	const { delay = 0.05, duration = 0.7, y = 24 } = options;

	node.style.opacity = '0';
	node.style.transform = `translateY(${y}px)`;
	node.style.willChange = 'transform, opacity';

	const controls = animate(
		node,
		{ opacity: [0, 1], transform: [`translateY(${y}px)`, 'translateY(0px)'] },
		{
			delay,
			duration,
			easing: [0.16, 1, 0.3, 1]
		}
	);

	controls.then(() => {
		if (node.isConnected) {
			node.style.willChange = 'auto';
			node.style.transform = '';
		}
	});

	return {
		destroy() {
			stopControls(controls);
		}
	};
}

/**
 * Svelte action: floatingBadge
 * Spring entrance for floating cards/badges, followed by subtle ambient float with proper cleanup.
 */
export function floatingBadge(node, options = {}) {
	if (typeof window === 'undefined') return;

	if (isReducedMotion()) {
		node.style.opacity = '1';
		node.style.transform = 'none';
		return;
	}

	const { delay = 0.35, duration = 0.6, floatOffset = 6, floatDuration = 3.6 } = options;
	let destroyed = false;
	let ambientControls = null;

	node.style.opacity = '0';
	node.style.transform = 'scale(0.9) translateY(14px)';
	node.style.willChange = 'transform, opacity';

	const entranceControls = animate(
		node,
		{
			opacity: [0, 1],
			transform: ['scale(0.9) translateY(14px)', 'scale(1) translateY(0px)']
		},
		{
			delay,
			duration,
			easing: [0.34, 1.56, 0.64, 1]
		}
	);

	entranceControls.then(() => {
		if (destroyed || !node.isConnected) return;
		ambientControls = animate(
			node,
			{
				transform: ['translateY(0px)', `translateY(-${floatOffset}px)`, 'translateY(0px)']
			},
			{
				duration: floatDuration,
				repeat: Infinity,
				easing: 'ease-in-out'
			}
		);
	});

	return {
		destroy() {
			destroyed = true;
			stopControls(entranceControls);
			stopControls(ambientControls);
			node.style.willChange = 'auto';
		}
	};
}

/**
 * Svelte action: parallaxFood
 * Subtle scroll-linked depth offset for layered food showcase elements.
 * Uses GPU-only transform and disables under reduced-motion.
 */
export function parallaxFood(node, options = {}) {
	if (typeof window === 'undefined' || isReducedMotion()) return;

	const { fromY = 12, toY = -16, rotate = 0 } = options;
	const rotateCss = rotate ? ` rotate(${rotate}deg)` : '';

	const animation = animate(
		node,
		{
			transform: [
				`translateY(${fromY}px)${rotateCss}`,
				`translateY(${toY}px)${rotateCss}`
			]
		},
		{ ease: 'linear' }
	);

	const stopScroll = scroll(animation, {
		target: node,
		offset: ['start end', 'end start']
	});

	return {
		destroy() {
			if (typeof stopScroll === 'function') stopScroll();
			stopControls(animation);
		}
	};
}

/**
 * Svelte action: pressSpring
 * Micro-interaction for buttons using Motion press() without breaking CSS :hover transforms.
 */
export function pressSpring(node) {
	if (typeof window === 'undefined' || isReducedMotion()) return;

	let pressAnim = null;

	const stopPress = press(node, () => {
		stopControls(pressAnim);
		pressAnim = animate(
			node,
			{ scale: 0.96 },
			{ duration: 0.12, easing: [0.16, 1, 0.3, 1] }
		);

		return () => {
			stopControls(pressAnim);
			pressAnim = animate(
				node,
				{ scale: 1 },
				{ duration: 0.22, easing: [0.34, 1.56, 0.64, 1] }
			);
			pressAnim.then(() => {
				if (node.isConnected) {
					node.style.transform = '';
				}
			});
		};
	});

	return {
		destroy() {
			if (typeof stopPress === 'function') stopPress();
			stopControls(pressAnim);
		}
	};
}

/**
 * Svelte action: focusOnMount
 * Moves keyboard focus inside modal/drawer for accessible navigation.
 */
export function focusOnMount(node) {
	if (typeof window === 'undefined') return;
	const previousFocused = document.activeElement;
	const focusable = node.querySelector(
		'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
	);
	requestAnimationFrame(() => {
		if (focusable && typeof focusable.focus === 'function') {
			focusable.focus({ preventScroll: true });
		} else {
			node.setAttribute('tabindex', '-1');
			node.focus({ preventScroll: true });
		}
	});

	return {
		destroy() {
			if (previousFocused && typeof previousFocused.focus === 'function' && previousFocused.isConnected) {
				previousFocused.focus({ preventScroll: true });
			}
		}
	};
}

/**
 * Svelte action: ambientFloat
 * Organic, slow floating + slight tilt motion for layered food cards so dishes feel alive.
 */
export function ambientFloat(node, options = {}) {
	if (typeof window === 'undefined' || isReducedMotion()) return;

	const { y = 8, rotate = 0, duration = 4.6, delay = 0 } = options;
	const baseRotate = rotate;

	const controls = animate(
		node,
		{
			transform: [
				`translateY(0px) rotate(${baseRotate}deg)`,
				`translateY(-${y}px) rotate(${baseRotate + 1.2}deg)`,
				`translateY(0px) rotate(${baseRotate}deg)`
			]
		},
		{
			delay,
			duration,
			repeat: Infinity,
			easing: 'ease-in-out'
		}
	);

	return {
		destroy() {
			stopControls(controls);
		}
	};
}

/**
 * Svelte action: interactiveTilt
 * Pointer-reactive subtle 3D perspective tilt on non-touch screens for immersive food stage.
 */
export function interactiveTilt(node, options = {}) {
	if (typeof window === 'undefined' || isReducedMotion()) return;
	if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

	const { maxTilt = 7, scale = 1.02 } = options;
	let anim = null;

	function onPointerMove(e) {
		const rect = node.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		const px = (e.clientX - rect.left) / rect.width - 0.5;
		const py = (e.clientY - rect.top) / rect.height - 0.5;
		const rotateY = (px * maxTilt * 2).toFixed(2);
		const rotateX = (-py * maxTilt * 2).toFixed(2);

		stopControls(anim);
		anim = animate(
			node,
			{
				transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`
			},
			{ duration: 0.22, easing: [0.16, 1, 0.3, 1] }
		);
	}

	function onPointerLeave() {
		stopControls(anim);
		anim = animate(
			node,
			{ transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)' },
			{ duration: 0.45, easing: [0.16, 1, 0.3, 1] }
		);
		anim.then(() => {
			if (node.isConnected) node.style.transform = '';
		});
	}

	node.addEventListener('pointermove', onPointerMove);
	node.addEventListener('pointerleave', onPointerLeave);

	return {
		destroy() {
			stopControls(anim);
			node.removeEventListener('pointermove', onPointerMove);
			node.removeEventListener('pointerleave', onPointerLeave);
		}
	};
}

/**
 * Svelte action: cardScrollReveal
 * Smooth per-card scroll entrance for menu grids across desktop, tablet, and mobile.
 */
export function cardScrollReveal(node, options = {}) {
	if (typeof window === 'undefined') return;

	if (isReducedMotion()) {
		node.style.opacity = '1';
		node.style.transform = 'none';
		return;
	}

	const { duration = 0.58, y = 24, scale = 0.97 } = options;

	let activeControls = null;
	let stopObserver = null;
	let hasRevealed = false;

	node.style.opacity = '0';
	node.style.transform = `translateY(${y}px) scale(${scale})`;
	node.style.willChange = 'transform, opacity';

	stopObserver = inView(
		node,
		() => {
			if (hasRevealed) return;
			hasRevealed = true;

			// Light horizontal stagger only when multiple cards sit side-by-side on desktop/tablet
			let rowDelay = 0;
			const rect = node.getBoundingClientRect();
			const parent = node.parentElement;
			if (parent && parent.clientWidth > 520 && rect.width > 0) {
				const siblings = Array.from(parent.children);
				const sameRowBefore = siblings.filter((el) => {
					if (el === node) return false;
					const r = el.getBoundingClientRect();
					return Math.abs(r.top - rect.top) < 24 && r.left < rect.left;
				}).length;
				rowDelay = Math.min(sameRowBefore * 0.055, 0.22);
			}

			activeControls = animate(
				node,
				{
					opacity: [0, 1],
					transform: [`translateY(${y}px) scale(${scale})`, 'translateY(0px) scale(1)']
				},
				{
					delay: rowDelay,
					duration,
					easing: [0.16, 1, 0.3, 1]
				}
			);

			activeControls.then(() => {
				if (!node.isConnected) return;
				node.style.willChange = 'auto';
				node.style.transform = '';
			});

			if (typeof stopObserver === 'function') stopObserver();
		},
		{ amount: 0.08 }
	);

	return {
		destroy() {
			if (typeof stopObserver === 'function') stopObserver();
			stopControls(activeControls);
		}
	};
}
