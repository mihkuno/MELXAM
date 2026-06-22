<script lang="ts">
	import * as Avatar from "$lib/components/ui/avatar/index.js";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
	import * as Sidebar from "$lib/components/ui/sidebar/index.js";
	import { useSidebar } from "$lib/components/ui/sidebar/index.js";
	import ChevronsUpDownIcon from "@lucide/svelte/icons/chevrons-up-down";
	import { invalidateAll } from "$app/navigation";

	import { session } from "$lib/stores/session.svelte";

	type User = {
		id: string;
		name: string;
		role: string;
		tenant_name?: string;
		company?: string;
		avatar?: string;
		email?: string;
	};

	let {
		currentUserId,
		users
	}: {
		currentUserId: string | null;
		users: User[];
	} = $props();

	const sidebar = useSidebar();

	const currentUser = $derived(
		users.find((u) => u.id === currentUserId) ?? users[0]
	);

	async function switchUser(user: User) {
		session.currentUserId = user.id;
		await fetch("/api/session", {
			method: "POST",
			body: JSON.stringify({ userId: user.id }),
			headers: {
				"Content-Type": "application/json"
			}
		});
		await invalidateAll();
	}
</script>

<Sidebar.Menu>
	<Sidebar.MenuItem>
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props }: { props?: Record<string, unknown> })}
					<Sidebar.MenuButton
						size="lg"
						class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground cursor-pointer"
						{...props}
					>
						<Avatar.Root class="size-8 rounded-lg">
							<Avatar.Image
								src={currentUser?.avatar}
								alt={currentUser?.name}
							/>
							<Avatar.Fallback class="rounded-lg">
								{currentUser?.name?.slice(0, 2).toUpperCase() ?? "NA"}
							</Avatar.Fallback>
						</Avatar.Root>

						<div class="grid flex-1 text-start text-sm leading-tight">
							<span class="truncate font-medium">
								{currentUser?.name ?? "No User Selected"}
							</span>

							<span class="truncate text-xs">
								{currentUser?.role ?? ""}
								{currentUser?.tenant_name
									? ` - ${currentUser.tenant_name}`
									: ""}
							</span>
						</div>

						<ChevronsUpDownIcon class="ms-auto size-4" />
					</Sidebar.MenuButton>
				{/snippet}
			</DropdownMenu.Trigger>

			<DropdownMenu.Content
				class="w-(--bits-dropdown-menu-anchor-width) min-w-56 rounded-lg"
				side={sidebar.isMobile ? "bottom" : "right"}
				align="end"
				sideOffset={4}
			>
				{#each users as user, i}
					<DropdownMenu.Item
						class={`flex items-center gap-2 px-1 py-1.5 text-sm cursor-pointer ${
							user.id === currentUserId
								? "bg-sidebar-accent"
								: ""
						}`}
						onclick={() => switchUser(user)}
					>
						<Avatar.Root class="size-8 rounded-lg">
							<Avatar.Image
								src={user.avatar}
								alt={user.name}
							/>

							<Avatar.Fallback class="rounded-lg">
								{user.name.slice(0, 2).toUpperCase()}
							</Avatar.Fallback>
						</Avatar.Root>

						<div class="grid flex-1 leading-tight">
							<span class="truncate font-medium">
								{user.name}
							</span>

							<span class="truncate text-xs">
								{user.role}
								{user.tenant_name
									? ` - ${user.tenant_name}`
									: ""}
							</span>
						</div>

						{#if user.id === currentUserId}
							<span class="text-xs text-muted-foreground">
								Active
							</span>
						{/if}
					</DropdownMenu.Item>

					{#if i < users.length - 1}
						<DropdownMenu.Separator />
					{/if}
				{/each}
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Sidebar.MenuItem>
</Sidebar.Menu>

<style>
	.selected {
		background: var(--sidebar-accent);
	}
</style>