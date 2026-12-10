<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { researchEnabled } from '../mode';
	import { site } from '../../site';
</script>

<nav class="research-nav" aria-label={`${site.name} navigation`}>
	<a
		href={resolve('/')}
		aria-current={page.url.pathname.endsWith('/collection') ||
		page.url.pathname.endsWith('/gallery')
			? undefined
			: 'page'}
	>
		Studio
	</a>
	{#if researchEnabled}<a
			href={resolve('/collection')}
			aria-current={page.url.pathname.endsWith('/collection') ? 'page' : undefined}
		>
			Collection
		</a>{/if}
	<a
		href={resolve('/gallery')}
		aria-current={page.url.pathname.endsWith('/gallery') ? 'page' : undefined}
	>
		Gallery
	</a>
	{#if researchEnabled}<span>Research edition</span>{/if}
</nav>
