<script module>
	import { addCollection } from '@iconify/svelte';
	import tablerIcons from '#lib/data/tabler-icons.json';

	addCollection(tablerIcons);
</script>

<script>
	import Icon from '@iconify/svelte';

	let {
		name,
		size = '1em',
		class: className = '',
		inline = false,
		ariaHidden = true
	} = $props();
</script>

<Icon
	icon="tabler:{name}"
	width={size}
	height={size}
	{inline}
	class="app-icon {className}"
	aria-hidden={ariaHidden ? 'true' : undefined}
/>

<style>
	:global(.app-icon) {
		flex-shrink: 0;
		display: inline-block;
		vertical-align: middle;
	}
</style>
