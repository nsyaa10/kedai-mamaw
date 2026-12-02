import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';
import { storeInfo } from '#lib/data/store-info.js';

const STORAGE_KEY = 'kedai_mamaw_cart';

/**
 * @typedef {Object} CartItem
 * @property {string} [id]
 * @property {string} name
 * @property {number} price
 * @property {string} image
 * @property {number} quantity
 * @property {string} [note]
 */

/**
 * @typedef {Object} CustomerDetails
 * @property {string} [name]
 * @property {string} [type]
 * @property {string} [address]
 */

/**
 * @returns {CartItem[]}
 */
function getInitialCart() {
	if (browser) {
		try {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved) {
				return JSON.parse(saved);
			}
		} catch (e) {
			console.error('Failed to load cart from localStorage:', e);
		}
	}
	return [];
}

/** @type {import('svelte/store').Writable<CartItem[]>} */
const internalCart = writable(getInitialCart());

if (browser) {
	internalCart.subscribe((items) => {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
		} catch (e) {
			console.error('Failed to save cart to localStorage:', e);
		}
	});
}

export const cart = {
	subscribe: internalCart.subscribe,

	/**
	 * @param {{ id?: string, name: string, price: number, image: string }} item
	 * @param {number|string} [quantity=1]
	 * @param {string} [note='']
	 */
	addItem(item, quantity = 1, note = '') {
		internalCart.update((items) => {
			const safeQty = Math.max(1, Math.floor(Number(quantity)) || 1);
			const cleanNote = (note || '').trim();

			// Find existing item with matching name and note
			const existingIndex = items.findIndex(
				(i) => i.name === item.name && (i.note || '').trim() === cleanNote
			);

			if (existingIndex > -1) {
				const updated = [...items];
				updated[existingIndex] = {
					...updated[existingIndex],
					quantity: updated[existingIndex].quantity + safeQty
				};
				return updated;
			} else {
				return [
					...items,
					{
						id: item.id || Date.now().toString(),
						name: item.name,
						price: item.price,
						image: item.image,
						quantity: safeQty,
						note: cleanNote
					}
				];
			}
		});
	},

	/**
	 * @param {number} index
	 * @param {number} delta
	 */
	updateQuantity(index, delta) {
		internalCart.update((items) => {
			if (!items[index]) return items;
			const updated = [...items];
			const newQty = updated[index].quantity + delta;
			if (newQty <= 0) {
				updated.splice(index, 1);
			} else {
				updated[index] = {
					...updated[index],
					quantity: newQty
				};
			}
			return updated;
		});
	},

	/**
	 * @param {number} index
	 */
	removeItem(index) {
		internalCart.update((items) => {
			const updated = [...items];
			updated.splice(index, 1);
			return updated;
		});
	},

	clear() {
		internalCart.set([]);
	}
};

export const cartCount = derived(cart, ($cart) =>
	$cart.reduce((sum, item) => sum + item.quantity, 0)
);

export const cartTotal = derived(cart, ($cart) =>
	$cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
);

/**
 * @param {number|string} amount
 * @returns {string}
 */
export function formatRupiah(amount) {
	return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

/**
 * @param {CartItem[]} items
 * @param {CustomerDetails} [customer={}]
 * @returns {string}
 */
export function generateWhatsAppCheckoutUrl(items, customer = {}) {
	if (!items || items.length === 0) return '#';

	let message = `Halo ${storeInfo.name}, saya mau pesan:\n\n`;

	let total = 0;
	items.forEach((item, idx) => {
		const subtotal = item.price * item.quantity;
		total += subtotal;
		message += `${idx + 1}. *${item.name}* (${item.quantity}x) - ${formatRupiah(subtotal)}\n`;
		if (item.note && item.note.trim()) {
			message += `   Catatan: ${item.note.trim()}\n`;
		}
	});

	message += `\n*Total: ${formatRupiah(total)}*\n\n`;

	const cleanName = (customer.name || '').trim();
	const cleanType = (customer.type || '').trim();
	const cleanAddress = (customer.address || '').trim();

	if (cleanName) message += `Nama: ${cleanName}\n`;
	if (cleanType) message += `Pesanan: ${cleanType}\n`;
	if (cleanAddress) message += `Alamat: ${cleanAddress}\n`;

	message += `\nTerima kasih!`;

	return `https://wa.me/${storeInfo.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * @param {{ name: string, price: number }} item
 * @param {number|string} [quantity=1]
 * @param {string} [note='']
 * @returns {string}
 */
export function generateSingleItemWhatsAppUrl(item, quantity = 1, note = '') {
	const qty = Math.min(99, Math.max(1, Math.floor(Number(quantity)) || 1));
	const subtotal = item.price * qty;

	let message = `Halo ${storeInfo.name}, saya mau pesan:\n\n`;
	message += `*${item.name}* (${qty}x) - ${formatRupiah(subtotal)}\n`;

	const cleanNote = (note || '').trim();
	if (cleanNote) {
		message += `Catatan: ${cleanNote}\n`;
	}

	message += `\nTerima kasih!`;

	return `https://wa.me/${storeInfo.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
