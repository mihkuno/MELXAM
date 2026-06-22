<script lang="ts">
	import '../layout.css';
	import favicon from '$lib/assets/favicon.svg';

	import BotIcon from "@lucide/svelte/icons/bot";
	import UsersIcon from "@lucide/svelte/icons/users";
	import BuildingIcon from "@lucide/svelte/icons/building";
	import ClipboardIcon from "@lucide/svelte/icons/clipboard";
	import FolderKanban from "@lucide/svelte/icons/folder-kanban";
	import { Separator } from "$lib/components/ui/separator/index.js";
	import * as Breadcrumb from "$lib/components/ui/breadcrumb/index.js";

	import NavSection from "$lib/components/nav-section.svelte";
	import NavUser from "$lib/components/nav-user.svelte";
	import * as Sidebar from "$lib/components/ui/sidebar/index.js";
	import type { ComponentProps } from "svelte";
	import { SidebarProvider } from "$lib/components/ui/sidebar/index.js";

	import { page } from '$app/state';
	import { onMount } from 'svelte';
	
	import { session } from '$lib/stores/session.svelte';
	
	let {
		ref = $bindable(null),
		collapsible = "icon",
		data,
		children,
		...restProps
	} = $props();

	let currentRoute = $derived(
		page.url.pathname.split('/')[1]
	);
	
	let users = $derived(data.users || []);

	$effect(() => {
		if (data.currentUserId) {
			session.currentUserId = data.currentUserId;
		}
	});

	const parts = {
		users: [
			{
				name: "shadcn",
				role: "Admin",
				company: "MeldCX",
				avatar: "/avatars/shadcn.jpg",
			},
			{
				name: "shadcn",
				role: "Admin",
				company: "",
				avatar: "/avatars/shadcn.jpg",
			},
			{
				name: "shadcn",
				role: "Admin",
				company: "MeldCX",
				avatar: "/avatars/shadcn.jpg",
			},
		],
		general: [
			{
				name: "Tasks",
				url: "/tasks",
				icon: ClipboardIcon,
			}
		],
		tools: [
			{
				name: "AI Chat",
				url: "/chat",
				icon: BotIcon,
			},
		],
	};

	let adminItems = $derived([
		(data.currentUser?.role === 'super_admin' || data.currentUser?.role === 'admin') && {
			name: "Users",
			url: "/users",
			icon: UsersIcon,
		},
		data.currentUser?.role === 'super_admin' && {
			name: "Tenants",
			url: "/tenants",
			icon: BuildingIcon,
		}
	].filter(Boolean));
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<SidebarProvider>
	<Sidebar.Root bind:ref {collapsible} {...restProps}>
		<Sidebar.Header class="group-data-[collapsible=icon]:hidden">
			<div class="flex justify-center items-center gap-2 px-2 py-4 rounded-md">
				<FolderKanban size="22"  />
				<div class="grid flex-1 text-start text-md leading-tight">
					TaskFlow
				</div>
			</div>
		</Sidebar.Header>
		<Sidebar.Content>
			<NavSection label='General' items={parts.general} />
			{#if adminItems.length > 0}
				<NavSection label='Admin' items={adminItems} />
			{/if}
			<NavSection label='Tools' items={parts.tools} />
		</Sidebar.Content>
		<Sidebar.Footer>
			<NavUser
				currentUserId={session.currentUserId}
				users={users}
			/>
		</Sidebar.Footer>
		<Sidebar.Rail />
	</Sidebar.Root>

	<Sidebar.Inset>
		<header class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
			<div class="flex items-center gap-2 px-4">
				<Sidebar.Trigger class="-ms-1 cursor-pointer" />
				<Separator orientation="vertical" class="me-2 data-[orientation=vertical]:h-4" />
			
				<Breadcrumb.Root>
					<Breadcrumb.List>
						<!-- <Breadcrumb.Item class="hidden md:block">
						<Breadcrumb.Link href="##">
							Build Your Application
						</Breadcrumb.Link>
						</Breadcrumb.Item>
						<Breadcrumb.Separator class="hidden md:block" /> -->
						<Breadcrumb.Item>
							<Breadcrumb.Page class="capitalize">{currentRoute}</Breadcrumb.Page>
						</Breadcrumb.Item>
					</Breadcrumb.List>
				</Breadcrumb.Root>
			
			</div>
		</header>

		<div class="flex flex-1 flex-col gap-4 p-4 pt-0">
			{@render children()}
		</div>
	</Sidebar.Inset>

</SidebarProvider>
