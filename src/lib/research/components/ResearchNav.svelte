<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<nav class="research-nav" aria-label="Main navigation">
	<a
		href={resolve('/')}
		aria-current={page.url.pathname.endsWith('/collection') ||
		page.url.pathname.endsWith('/gallery')
			? undefined
			: 'page'}
	>
		Paint studio
	</a>
	<a
		href={resolve('/collection')}
		aria-current={page.url.pathname.endsWith('/collection') ? 'page' : undefined}
	>
		Collection
	</a>
	<a
		href={resolve('/gallery')}
		aria-current={page.url.pathname.endsWith('/gallery') ? 'page' : undefined}
	>
		Gallery
	</a>
	<span>Research edition</span>
</nav>
