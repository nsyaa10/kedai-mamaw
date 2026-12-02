export const categories = [
	{ id: 'all', name: 'Semua Menu', icon: 'tools-kitchen-2' },
	{ id: 'mie', name: 'Aneka Mie', icon: 'bowl-chopsticks', title: 'Zona Resmi Pencinta Mie MAMAW!' },
	{ id: 'pangsit', name: 'Pangsit & Wonton', icon: 'dumpling', title: 'Bukan Pangsit Biasa, Ini Pangsit Legenda!' },
	{ id: 'udang', name: 'Dimsum & Udang', icon: 'fish', title: 'Rasa Udang MAMAW? Auto Candu!' },
	{ id: 'bakso', name: 'Bakso Juara', icon: 'flame', title: 'MAMAW Bakso — Isi Hari Makan Baso Rasa Juara!' }
];

export const menuItems = [
	{
		id: 'mie-jeubew',
		name: 'Mie Jeubew',
		price: 12000,
		image: '/img/miejbw.png',
		category: 'mie',
		badge: 'Best Seller',
		badgeType: 'warning',
		spicyLevel: 'Level 1-10',
		isFavorite: true,
		desc: 'Mie gurih khas Mamaw dengan sentuhan rempah pilihan. Rasanya nendang, pedasnya ngangenin, cocok buat pencinta mie sejati!'
	},
	{
		id: 'mie-rakyat-pedas-asin',
		name: 'Mie Rakyat Pedas Asin',
		price: 12000,
		image: '/img/mie pedas asin.png',
		category: 'mie',
		badge: 'Hot Item',
		badgeType: 'danger',
		spicyLevel: 'Level 1-10',
		isFavorite: false,
		desc: 'Mie pedas gurih dengan bumbu asin khas rumahan yang bikin nagih. Memiliki Level Kepedasan 1-10.'
	},
	{
		id: 'mie-rakyat-pedas-manis',
		name: 'Mie Rakyat Pedas Manis',
		price: 12000,
		image: '/img/mie jbw2.png',
		category: 'mie',
		badge: 'Favorit',
		badgeType: 'primary',
		spicyLevel: 'Level 1-10',
		isFavorite: false,
		desc: 'Perpaduan pedas dan manis dalam satu mangkuk! Mie ini disajikan dengan saus spesial Mamaw, Memiliki Level Kepedasan 1-10.'
	},
	{
		id: 'mie-ramen',
		name: 'Mie Ramen',
		price: 15000,
		image: '/img/mie ramen.png',
		category: 'mie',
		badge: 'Special',
		badgeType: 'info',
		spicyLevel: 'Gurih Kaldu Mantap',
		isFavorite: false,
		desc: 'Ramen khas Jepang dengan sentuhan lokal. Kuah gurih, mie kenyal, lengkap dengan full topping, telur dan chicken katsu!'
	},
	{
		id: 'wonton-chilli-oil',
		name: 'Wonton Chilli Oil',
		price: 12000,
		image: '/img/pangsit2.png',
		category: 'pangsit',
		badge: 'Favorit',
		badgeType: 'danger',
		spicyLevel: 'Level 1-5',
		isFavorite: true,
		desc: 'Pangsit rebus isi daging ayam pilihan, disiram minyak cabai khas Mamaw yang wangi dan pedasnya nampol! Gurih, pedas, dan nagih dalam satu suapan! Memiliki Level Kepedasan 1-5.'
	},
	{
		id: 'wonton-soup',
		name: 'Wonton Soup',
		price: 12000,
		image: '/img/wonton soup.png',
		category: 'pangsit',
		badge: 'Warm & Comfort',
		badgeType: 'info',
		spicyLevel: 'Kaldu Bening Hangat',
		isFavorite: false,
		desc: 'Pangsit isi ayam yang lembut, disajikan dalam kuah kaldu sapi bening gurih, hangat, dan nyaman di perut. Cocok buat cuaca dingin atau mood yang butuh pelukan rasa!'
	},
	{
		id: 'udang-rambutan',
		name: 'Udang Rambutan',
		price: 12000,
		image: '/img/udang rambutan.png',
		category: 'udang',
		badge: 'Super Crispy',
		badgeType: 'warning',
		spicyLevel: 'Isi 3 Pcs',
		isFavorite: true,
		desc: 'Udang pilihan dibalut mie renyah menyerupai rambut rambutan, digoreng hingga keemasan. Renyah di luar, juicy di dalam - camilan premium yang bikin nagih! Berisi 3 pcs.'
	},
	{
		id: 'udang-keju',
		name: 'Udang Keju',
		price: 12000,
		image: '/img/udang.png',
		category: 'udang',
		badge: 'New',
		badgeType: 'success',
		spicyLevel: 'Isi 3 Pcs',
		isFavorite: false,
		desc: 'Perpaduan udang segar dan keju meleleh dalam balutan renyah yang gurih. Sekali gigit, lumer di mulut - rasa mewah yang bikin jatuh cinta! Berisi 3 pcs.'
	},
	{
		id: 'bakso-urat-keju-sambel-mercon',
		name: 'Bakso Urat Keju Sambel Mercon',
		price: 13000,
		image: '/img/baso2.png',
		category: 'bakso',
		badge: 'Hot & Spicy',
		badgeType: 'danger',
		spicyLevel: 'Mercon Ekstrem',
		isFavorite: true,
		desc: 'Bakso urat isi keju lumer, disiram sambel mercon khas Mamaw yang super pedas dan nendang! Cocok buat pencinta pedas ekstrem - siap-siap keringetan puas!'
	},
	{
		id: 'bakso-urat-keju-chilli-oil',
		name: 'Bakso Urat Keju Chilli Oil',
		price: 13000,
		image: '/img/baso1.png',
		category: 'bakso',
		badge: 'Aromatic Spice',
		badgeType: 'primary',
		spicyLevel: 'Chilli Oil Gurih',
		isFavorite: false,
		desc: 'Bakso urat berisi keju gurih yang meleleh di dalam, disajikan dengan minyak cabai aromatik racikan spesial Mamaw. Gurih, pedas, dan bikin pengen nambah!'
	}
];

