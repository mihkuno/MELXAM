<script lang="ts">
    import * as Table from "$lib/components/ui/table/index.js";
    import * as Select from "$lib/components/ui/select/index.js";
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
    let isAdmin = $derived(currentUser?.role === 'admin');
    let isStaff = $derived(currentUser?.role === 'staff');
    let canManageUsers = $derived(isSuperAdmin || isAdmin);

    let createDialogOpen = $state(false);
    let editDialogOpen = $state(false);
    let deleteDialogOpen = $state(false);

    let newUser = $state({
        name: '', email: '', role: 'staff', tenantId: currentUser?.tenant_id || ''
    });
    
    let editUser = $state({
        id: '', name: '', email: '', role: 'staff', tenantId: ''
    });
    let deleteUserId = $state('');

    let tenants = $derived(data.tenants || []);
    let users = $derived(data.users || []);

    const assignableRoles = $derived(
        isSuperAdmin 
            ? [{ value: 'super_admin', label: 'Super Admin' }, { value: 'admin', label: 'Admin' }, { value: 'staff', label: 'Staff' }]
            : [{ value: 'admin', label: 'Admin' }, { value: 'staff', label: 'Staff' }]
    );

    let selectedTenantFilter = $state('all');
    let filteredUsers = $derived(
        selectedTenantFilter === 'all' 
            ? users 
            : users.filter(u => u.tenant_id === selectedTenantFilter)
    );

    function openEdit(user: any) {
        editUser = { ...user, tenantId: user.tenant_id || '' };
        editDialogOpen = true;
    }

    function openDelete(id: string) {
        deleteUserId = id;
        deleteDialogOpen = true;
    }

    $effect(() => {
        if (createDialogOpen && !isSuperAdmin) {
            newUser.tenantId = currentUser?.tenant_id || '';
        }
    });
</script>

<div class="flex gap-2 mb-4">
    {#if isSuperAdmin}
    <Select.Root type="single" value={selectedTenantFilter} onValueChange={(v) => selectedTenantFilter = v}>
        <Select.Trigger class="w-[180px]">
            {selectedTenantFilter === 'all' ? 'All Tenants' : tenants.find(t => t.id === selectedTenantFilter)?.name}
        </Select.Trigger>
        <Select.Content>
            <Select.Item value="all">All Tenants</Select.Item>
            {#each tenants as tenant}
                <Select.Item value={tenant.id}>{tenant.name}</Select.Item>
            {/each}
        </Select.Content>
    </Select.Root>
    {/if}

    {#if canManageUsers}
    <Dialog.Root bind:open={createDialogOpen}>
        <Dialog.Trigger>
            <Button variant="outline" class="pr-4 cursor-pointer">
                <PlusIcon />
                New User
            </Button>
        </Dialog.Trigger>

        <Dialog.Content class="sm:max-w-[440px]">
            <form method="POST" action="?/create" use:enhance={() => {
                return async ({ update, result }) => {
                    if (result.type === 'success') {
                        createDialogOpen = false;
                        newUser = { name: '', email: '', role: 'staff', tenantId: currentUser?.tenant_id || '' };
                    }
                    update();
                };
            }}>
            <Dialog.Header>
                <Dialog.Title>New User</Dialog.Title>
            </Dialog.Header>

            <div class="grid gap-4 py-4">
                <div class="grid gap-2">
                    <Label for="user-name">Full Name</Label>
                    <Input id="user-name" name="name" bind:value={newUser.name} />
                </div>
                <div class="grid gap-2">
                    <Label for="user-email">Email</Label>
                    <Input id="user-email" name="email" type="email" bind:value={newUser.email} />
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div class="grid gap-2">
                        <Label>Tenant</Label>
                        <Select.Root type="single" value={newUser.tenantId} onValueChange={(v) => (newUser.tenantId = v)} disabled={!isSuperAdmin}>
                            <Select.Trigger class="w-full">
                                {newUser.tenantId ? tenants.find(t => t.id === newUser.tenantId)?.name : 'Select tenant'}
                            </Select.Trigger>
                            <Select.Content>
                                {#each tenants as tenant}
                                    <Select.Item value={tenant.id}>{tenant.name}</Select.Item>
                                {/each}
                            </Select.Content>
                        </Select.Root>
                        <input type="hidden" name="tenantId" value={newUser.tenantId} />
                    </div>
                    <div class="grid gap-2">
                        <Label>Role</Label>
                        <Select.Root type="single" value={newUser.role} onValueChange={(v) => (newUser.role = v)}>
                            <Select.Trigger class="w-full">
                                {assignableRoles.find(r => r.value === newUser.role)?.label ?? 'Select role'}
                            </Select.Trigger>
                            <Select.Content>
                                {#each assignableRoles as role}
                                    <Select.Item value={role.value}>{role.label}</Select.Item>
                                {/each}
                            </Select.Content>
                        </Select.Root>
                        <input type="hidden" name="role" value={newUser.role} />
                    </div>
                </div>
            </div>
            <Dialog.Footer>
                <Button variant="outline" type="button" onclick={() => (createDialogOpen = false)}>Cancel</Button>
                <Button type="submit" disabled={!newUser.name || !newUser.email || (!newUser.tenantId && !isSuperAdmin)}>Create User</Button>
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
                <Table.Head class="w-[30%]">Email</Table.Head>
                <Table.Head class="w-[20%]">Tenant</Table.Head>
                <Table.Head class="w-[15%]">Role</Table.Head>
                <Table.Head class="w-[5%]"></Table.Head>
            </Table.Row>
        </Table.Header>

        <Table.Body>
            {#each filteredUsers as user}
            <Table.Row>
                <Table.Cell class="font-medium">{user.name}</Table.Cell>
                <Table.Cell class="text-muted-foreground">{user.email}</Table.Cell>
                <Table.Cell>{user.tenant_name || '-'}</Table.Cell>
                <Table.Cell>
                    <span class="text-xs font-medium text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full capitalize">
                        {user.role.replace('_', ' ')}
                    </span>
                </Table.Cell>
                <Table.Cell>
                    {#if canManageUsers && user.id !== currentUser?.id}
                    <DropdownMenu.Root>
                        <DropdownMenu.Trigger>
                            <Button variant="ghost" size="sm" class="h-7 w-7 p-0 cursor-pointer">
                                <MoreHorizontal />
                            </Button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Content align="end">
                            <DropdownMenu.Item class="cursor-pointer" onclick={() => openEdit(user)}>Edit</DropdownMenu.Item>
                            <DropdownMenu.Item class="cursor-pointer text-red-600 focus:text-red-600" onclick={() => openDelete(user.id)}>Delete</DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Root>
                    {/if}
                </Table.Cell>
            </Table.Row>
            {/each}
        </Table.Body>
    </Table.Root>
</div>

{#if canManageUsers}
<!-- Edit Dialog -->
<Dialog.Root bind:open={editDialogOpen}>
    <Dialog.Content class="sm:max-w-[440px]">
        <form method="POST" action="?/edit" use:enhance={() => {
            return async ({ update, result }) => {
                if (result.type === 'success') editDialogOpen = false;
                update();
            };
        }}>
        <Dialog.Header><Dialog.Title>Edit User</Dialog.Title></Dialog.Header>
        <div class="grid gap-4 py-4">
            <input type="hidden" name="id" value={editUser.id} />
            <div class="grid gap-2">
                <Label>Full Name</Label>
                <Input name="name" bind:value={editUser.name} />
            </div>
            <div class="grid gap-2">
                <Label>Email</Label>
                <Input name="email" type="email" bind:value={editUser.email} />
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div class="grid gap-2">
                    <Label>Tenant</Label>
                    <Select.Root type="single" value={editUser.tenantId} onValueChange={(v) => (editUser.tenantId = v)} disabled={!isSuperAdmin}>
                        <Select.Trigger class="w-full">
                            {editUser.tenantId ? tenants.find(t => t.id === editUser.tenantId)?.name : 'Select tenant'}
                        </Select.Trigger>
                        <Select.Content>
                            {#each tenants as tenant}
                                <Select.Item value={tenant.id}>{tenant.name}</Select.Item>
                            {/each}
                        </Select.Content>
                    </Select.Root>
                    <input type="hidden" name="tenantId" value={editUser.tenantId} />
                </div>
                <div class="grid gap-2">
                    <Label>Role</Label>
                    <Select.Root type="single" value={editUser.role} onValueChange={(v) => (editUser.role = v)}>
                        <Select.Trigger class="w-full">
                            {assignableRoles.find(r => r.value === editUser.role)?.label ?? 'Select role'}
                        </Select.Trigger>
                        <Select.Content>
                            {#each assignableRoles as role}
                                <Select.Item value={role.value}>{role.label}</Select.Item>
                            {/each}
                        </Select.Content>
                    </Select.Root>
                    <input type="hidden" name="role" value={editUser.role} />
                </div>
            </div>
        </div>
        <Dialog.Footer>
            <Button variant="outline" type="button" onclick={() => (editDialogOpen = false)}>Cancel</Button>
            <Button type="submit" disabled={!editUser.name || !editUser.email || (!editUser.tenantId && !isSuperAdmin)}>Save Changes</Button>
        </Dialog.Footer>
        </form>
    </Dialog.Content>
</Dialog.Root>

<!-- Delete Dialog -->
<Dialog.Root bind:open={deleteDialogOpen}>
    <Dialog.Content class="sm:max-w-[440px]">
        <form method="POST" action="?/delete" use:enhance={() => {
            return async ({ update, result }) => {
                if (result.type === 'success') deleteDialogOpen = false;
                update();
            };
        }}>
        <Dialog.Header><Dialog.Title>Delete User</Dialog.Title></Dialog.Header>
        <input type="hidden" name="id" value={deleteUserId} />
        <Dialog.Footer class="mt-4">
            <Button variant="outline" type="button" onclick={() => (deleteDialogOpen = false)}>Cancel</Button>
            <Button variant="destructive" type="submit">Delete</Button>
        </Dialog.Footer>
        </form>
    </Dialog.Content>
</Dialog.Root>
{/if}