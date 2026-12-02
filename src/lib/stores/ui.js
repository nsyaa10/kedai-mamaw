import { writable } from 'svelte/store';

/**
 * @typedef {Object} OrderModalItem
 * @property {string} [id]
 * @property {string} name
 * @property {number} price
 * @property {string} image
 * @property {string} [category]
 * @property {string} [badge]
 * @property {string} [badgeType]
 * @property {string} [spicyLevel]
 * @property {string} [desc]
 */

export const isCartOpen = writable(false);
export const isMobileMenuOpen = writable(false);

export const imageModal = writable({
	isOpen: false,
	src: '',
	title: ''
});

export const orderModal = writable({
	isOpen: false,
	/** @type {OrderModalItem | null} */
	item: null,
	quantity: 1,
	note: ''
});

export const toast = writable({
	message: '',
	/** @type {'success' | 'warning' | 'info'} */
	type: 'success',
	isVisible: false
});

/** @type {ReturnType<typeof setTimeout> | undefined} */
let toastTimeout;

/**
 * Menampilkan notifikasi toast interaktif
 * @param {string} message
 * @param {'success' | 'warning' | 'info'} [type='success']
 * @param {number} [duration=3000]
 */
export function showToast(message, type = 'success', duration = 3000) {
	if (toastTimeout) clearTimeout(toastTimeout);
	toast.set({ message, type, isVisible: true });
	toastTimeout = setTimeout(() => {
		toast.update((t) => ({ ...t, isVisible: false }));
	}, duration);
}

/**
 * Membuka modal preview gambar besar
 * @param {string} src
 * @param {string} [title='']
 */
export function openImageModal(src, title = '') {
	imageModal.set({
		isOpen: true,
		src,
		title
	});
}

/**
 * Menutup modal preview gambar besar
 */
export function closeImageModal() {
	imageModal.set({
		isOpen: false,
		src: '',
		title: ''
	});
}

/**
 * Membuka modal pemesanan cepat item
 * @param {OrderModalItem} item
 */
export function openOrderModal(item) {
	orderModal.set({
		isOpen: true,
		item,
		quantity: 1,
		note: ''
	});
}

/**
 * Menutup modal pemesanan cepat
 */
export function closeOrderModal() {
	orderModal.set({
		isOpen: false,
		item: null,
		quantity: 1,
		note: ''
	});
}
