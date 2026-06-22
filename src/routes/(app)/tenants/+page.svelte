<script lang="ts">
    import * as Table from "$lib/components/ui/table/index.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
    import { Button } from "$lib/components/ui/button/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Label } from "$lib/components/ui/label/index.js";
    import PlusIcon from '@lucide/svelte/icons/plus';
    import MoreHorizontal from '@lucide/svelte/icons/more-horizontal';
    import { enhance } from '$app/forms';

    let { data, form } = $props();
    let currentUser = $derived(data.currentUser);
    let isSuperAdmin = $derived(currentUser?.role === 'super_admin');

    let createDialogOpen = $state(false);
    let editDialogOpen = $state(false);
    let deleteDialogOpen = $state(false);

    let newTenant = $state({ name: '', slug: '', contactEmail: '' });
    let editTenant = $state({ id: '', name: '', slug: '', contactEmail: '' });
    let deleteTenantId = $state('');

    function handleNameInput(e: Event, target: 'new' | 'edit') {
        const value = (e.target as HTMLInputElement).value;
        const slug = value.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        if (target === 'new') {
            newTenant.name = value;
            newTenant.slug = slug;
        } else {
            editTenant.name = value;
            editTenant.slug = slug;
        }
    }

    function openEdit(tenant: any) {
        editTenant = { ...tenant, contactEmail: tenant.contact_email || '' };
        editDialogOpen = true;
    }

    function openDelete(id: string) {
        deleteTenantId = id;
        deleteDialogOpen = true;
    }
</script>

<div class="flex gap-2 mb-4">
    {#if isSuperAdmin}
    <Dialog.Root bind:open={createDialogOpen}>
        <Dialog.Trigger>
            <Button variant="outline" class="pr-4 cursor-pointer">
                <PlusIcon />
                New Tenant
            </Button>
        </Dialog.Trigger>

        <Dialog.Content class="sm:max-w-[440px]">
            <form method="POST" action="?/create" use:enhance={() => {
                return async ({ update, result }) => {
                    if (result.type === 'success') {
                        createDialogOpen = false;
                        newTenant = { name: '', slug: '', contactEmail: '' };
                    }
                    update();
                };
            }}>
            <Dialog.Header>
                <Dialog.Title>New Tenant</Dialog.Title>
                <Dialog.Description>
                    Create an organization. Each tenant has its own isolated users and tasks.
                </Dialog.Description>
            </Dialog.Header>

            <div class="grid gap-4 py-4">
                <div class="grid gap-2">
                    <Label for="tenant-name">Organization Name</Label>
                    <Input
                        id="tenant-name"
                        name="name"
                        placeholder="e.g. Acme Corp"
                        value={newTenant.name}
                        oninput={(e) => handleNameInput(e, 'new')}
                    />
                    <input type="hidden" name="slug" value={newTenant.slug} />
                </div>
            </div>

            <Dialog.Footer>
                <Button variant="outline" type="button" onclick={() => (createDialogOpen = false)}>Cancel</Button>
                <Button type="submit" disabled={!newTenant.name || !newTenant.slug}>
                    Create Tenant
                </Button>
            </Dialog.Footer>
            </form>
        </Dialog.Content>
    </Dialog.Root>
    {/if}
</div>

<div class="w-full overflow-x-auto">
    <Table.Root class="w-full table-fixed min-w-[480px]">
        <Table.Header>
            <Table.Row>
                <Table.Head class="w-[30%]">Name</Table.Head>
                <Table.Head class="w-[5%]"></Table.Head>
            </Table.Row>
        </Table.Header>

        <Table.Body>
            {#each data.tenants as tenant}
            <Table.Row>
                <Table.Cell class="font-medium">{tenant.name}</Table.Cell>

                <Table.Cell>
                    {#if isSuperAdmin}
                    <DropdownMenu.Root>
                        <DropdownMenu.Trigger>
                            <Button variant="ghost" size="sm" class="h-7 w-7 p-0 cursor-pointer">
                                <MoreHorizontal />
                            </Button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Content align="end">
                            <DropdownMenu.Item class="cursor-pointer" onclick={() => openEdit(tenant)}>Edit</DropdownMenu.Item>
                            <DropdownMenu.Item class="cursor-pointer text-red-600 focus:text-red-600" onclick={() => openDelete(tenant.id)}>Delete</DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Root>
                    {/if}
                </Table.Cell>
            </Table.Row>
            {/each}
        </Table.Body>
    </Table.Root>
</div>

{#if isSuperAdmin}
<!-- Edit Dialog -->
<Dialog.Root bind:open={editDialogOpen}>
    <Dialog.Content class="sm:max-w-[440px]">
        <form method="POST" action="?/edit" use:enhance={() => {
            return async ({ update, result }) => {
                if (result.type === 'success') {
                    editDialogOpen = false;
                }
                update();
            };
        }}>
        <Dialog.Header>
            <Dialog.Title>Edit Tenant</Dialog.Title>
        </Dialog.Header>
        <div class="grid gap-4 py-4">
            <input type="hidden" name="id" value={editTenant.id} />
            <div class="grid gap-2">
                <Label for="edit-tenant-name">Organization Name</Label>
                <Input
                    id="edit-tenant-name"
                    name="name"
                    value={editTenant.name}
                    oninput={(e) => handleNameInput(e, 'edit')}
                />
                <input type="hidden" name="slug" value={editTenant.slug} />
            </div>
        </div>
        <Dialog.Footer>
            <Button variant="outline" type="button" onclick={() => (editDialogOpen = false)}>Cancel</Button>
            <Button type="submit" disabled={!editTenant.name || !editTenant.slug}>Save Changes</Button>
        </Dialog.Footer>
        </form>
    </Dialog.Content>
</Dialog.Root>

<!-- Delete Dialog -->
<Dialog.Root bind:open={deleteDialogOpen}>
    <Dialog.Content class="sm:max-w-[440px]">
        <form method="POST" action="?/delete" use:enhance={() => {
            return async ({ update, result }) => {
                if (result.type === 'success') {
                    deleteDialogOpen = false;
                }
                update();
            };
        }}>
        <Dialog.Header>
            <Dialog.Title>Delete Tenant</Dialog.Title>
            <Dialog.Description>
                Are you sure? This will delete the tenant and all associated users and tasks.
            </Dialog.Description>
        </Dialog.Header>
        <input type="hidden" name="id" value={deleteTenantId} />
        <Dialog.Footer class="mt-4">
            <Button variant="outline" type="button" onclick={() => (deleteDialogOpen = false)}>Cancel</Button>
            <Button variant="destructive" type="submit">Delete</Button>
        </Dialog.Footer>
        </form>
    </Dialog.Content>
</Dialog.Root>
{/if}