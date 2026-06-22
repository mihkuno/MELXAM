<script lang="ts">
	import { useSidebar } from "$lib/components/ui/sidebar/context.svelte.js";
	import * as Sidebar from "$lib/components/ui/sidebar/index.js";

	let {
		label,
		items,
	}: {
		label: string;
		items: {
			name: string;
			url: string;
			// This should be `Component` after @lucide/svelte updates types
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			icon: any;
		}[];
	} = $props();

	const sidebar = useSidebar();
</script>

<Sidebar.Group>

	<Sidebar.GroupLabel class="group-data-[collapsible=icon]:hidden">
		{label}
	</Sidebar.GroupLabel>
	
	<Sidebar.Menu>
		{#each items as item (item.name)}
			<Sidebar.MenuItem>
				<Sidebar.MenuButton>
					{#snippet child({ props })}
					<a href={item.url} {...props}>
						<item.icon />
						<span class="group-data-[collapsible=icon]:hidden">
							{item.name}
						</span>
					</a>
					{/snippet}
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		{/each}
		<Sidebar.Separator class="mt-2 hidden group-data-[collapsible=icon]:block max-w-4 mx-auto" />
	</Sidebar.Menu>

</Sidebar.Group>