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
    let canCreateTask = $derived(isSuperAdmin || isAdmin);

    let createDialogOpen = $state(false);
    let editDialogOpen = $state(false);
    let deleteDialogOpen = $state(false);

    let newTask = $state({
        title: '', tenantId: currentUser?.tenant_id || '', assigneeId: '', status: 'todo', priority: 'medium'
    });
    
    let editTask = $state({
        id: '', title: '', tenantId: '', assigneeId: '', status: 'todo', priority: 'medium'
    });
    let deleteTaskId = $state('');

    let tenants = $derived(data.tenants || []);
    let allUsers = $derived(data.users || []);
    let tasks = $derived(data.tasks || []);

    let newAvailableStaff = $derived(
        newTask.tenantId ? allUsers.filter(u => u.tenant_id === newTask.tenantId) : []
    );
    let editAvailableStaff = $derived(
        editTask.tenantId ? allUsers.filter(u => u.tenant_id === editTask.tenantId) : []
    );

    let selectedTenantFilter = $state('all');
    let filteredTasks = $derived(
        selectedTenantFilter === 'all' 
            ? tasks 
            : tasks.filter(t => t.tenant_id === selectedTenantFilter)
    );

    function handleNewTenantChange(value: string) {
        newTask.tenantId = value;
        newTask.assigneeId = '';
    }

    function handleEditTenantChange(value: string) {
        editTask.tenantId = value;
        editTask.assigneeId = '';
    }

    function openEdit(task: any) {
        editTask = { 
            id: task.id,
            title: task.title,
            tenantId: task.tenant_id || '',
            assigneeId: task.assignee_id || '',
            status: task.status,
            priority: task.priority
        };
        editDialogOpen = true;
    }

    function openDelete(id: string) {
        deleteTaskId = id;
        deleteDialogOpen = true;
    }

    $effect(() => {
        if (createDialogOpen && !isSuperAdmin) {
            newTask.tenantId = currentUser?.tenant_id || '';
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

    {#if canCreateTask}
    <Dialog.Root bind:open={createDialogOpen}>
        <Dialog.Trigger>
            <Button variant="outline" class="pr-4 cursor-pointer">
                <PlusIcon />
                New Task
            </Button>
        </Dialog.Trigger>

        <Dialog.Content class="sm:max-w-[480px]">
            <form method="POST" action="?/create" use:enhance={() => {
                return async ({ update, result }) => {
                    if (result.type === 'success') {
                        createDialogOpen = false;
                        newTask = { title: '', tenantId: currentUser?.tenant_id || '', assigneeId: '', status: 'todo', priority: 'medium' };
                    }
                    update();
                };
            }}>
            <Dialog.Header>
                <Dialog.Title>New Task</Dialog.Title>
            </Dialog.Header>

            <div class="grid gap-4 py-4">
                <div class="grid gap-2">
                    <Label>Title</Label>
                    <Input name="title" bind:value={newTask.title} />
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div class="grid gap-2">
                        <Label>Tenant</Label>
                        <Select.Root type="single" value={newTask.tenantId} onValueChange={handleNewTenantChange} disabled={!isSuperAdmin}>
                            <Select.Trigger class="w-full">
                                {newTask.tenantId ? tenants.find(t => t.id === newTask.tenantId)?.name : 'Select tenant'}
                            </Select.Trigger>
                            <Select.Content>
                                {#each tenants as tenant}
                                    <Select.Item value={tenant.id}>{tenant.name}</Select.Item>
                                {/each}
                            </Select.Content>
                        </Select.Root>
                        <input type="hidden" name="tenantId" value={newTask.tenantId} />
                    </div>
                    <div class="grid gap-2">
                        <Label>Assign to</Label>
                        <Select.Root type="single" value={newTask.assigneeId} onValueChange={(v) => (newTask.assigneeId = v)} disabled={!newTask.tenantId}>
                            <Select.Trigger class="w-full">
                                {newTask.assigneeId ? newAvailableStaff.find(s => s.id === newTask.assigneeId)?.name : 'Unassigned'}
                            </Select.Trigger>
                            <Select.Content>
                                {#each newAvailableStaff as staff}
                                    <Select.Item value={staff.id}>{staff.name}</Select.Item>
                                {/each}
                            </Select.Content>
                        </Select.Root>
                        <input type="hidden" name="assigneeId" value={newTask.assigneeId} />
                    </div>
                </div>
            </div>
            <Dialog.Footer>
                <Button variant="outline" type="button" onclick={() => (createDialogOpen = false)}>Cancel</Button>
                <Button type="submit" disabled={!newTask.title || (!newTask.tenantId && !isSuperAdmin)}>Create Task</Button>
            </Dialog.Footer>
            </form>
        </Dialog.Content>
    </Dialog.Root>
    {/if}
</div>

<div class="w-full overflow-x-auto">
    <Table.Root class="w-full table-fixed min-w-[600px]">
        <Table.Header>
            <Table.Row>
                <Table.Head class="w-[30%]">Title</Table.Head>
                <Table.Head class="w-[20%]">Assignee</Table.Head>
                <Table.Head class="w-[20%]">Tenant</Table.Head>
                <Table.Head class="w-[20%]">Status</Table.Head>
                <Table.Head class="w-[5%]"></Table.Head>
            </Table.Row>
        </Table.Header>

        <Table.Body>
            {#each filteredTasks as task}
            <Table.Row>
                <Table.Cell class="font-medium break-words whitespace-normal">{task.title}</Table.Cell>
                <Table.Cell>{task.assignee_name || '-'}</Table.Cell>
                <Table.Cell>{task.tenant_name || '-'}</Table.Cell>
                <Table.Cell>
                    <span class="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded-full capitalize">
                        {task.status.replace('_', ' ')}
                    </span>
                </Table.Cell>
                <Table.Cell>
                    <DropdownMenu.Root>
                        <DropdownMenu.Trigger>
                            <Button variant="ghost" size="sm" class="h-7 w-7 p-0 cursor-pointer">
                                <MoreHorizontal />
                            </Button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Content align="end">
                            <DropdownMenu.Item class="cursor-pointer" onclick={() => openEdit(task)}>Edit</DropdownMenu.Item>
                            {#if !isStaff}
                            <DropdownMenu.Item class="cursor-pointer text-red-600 focus:text-red-600" onclick={() => openDelete(task.id)}>Delete</DropdownMenu.Item>
                            {/if}
                        </DropdownMenu.Content>
                    </DropdownMenu.Root>
                </Table.Cell>
            </Table.Row>
            {/each}
        </Table.Body>
    </Table.Root>
</div>

<!-- Edit Dialog -->
<Dialog.Root bind:open={editDialogOpen}>
    <Dialog.Content class="sm:max-w-[480px]">
        <form method="POST" action="?/edit" use:enhance={() => {
            return async ({ update, result }) => {
                if (result.type === 'success') editDialogOpen = false;
                update();
            };
        }}>
        <Dialog.Header><Dialog.Title>Edit Task</Dialog.Title></Dialog.Header>
        <div class="grid gap-4 py-4">
            <input type="hidden" name="id" value={editTask.id} />
            <div class="grid gap-2">
                <Label>Title</Label>
                <Input name="title" bind:value={editTask.title} disabled={isStaff} />
                {#if isStaff}
                <input type="hidden" name="title" value={editTask.title} />
                {/if}
            </div>
            <div class="grid grid-cols-2 gap-3">
                {#if !isStaff}
                <div class="grid gap-2">
                    <Label>Tenant</Label>
                    <Select.Root type="single" value={editTask.tenantId} onValueChange={handleEditTenantChange} disabled={!isSuperAdmin}>
                        <Select.Trigger class="w-full">
                            {editTask.tenantId ? tenants.find(t => t.id === editTask.tenantId)?.name : 'Select tenant'}
                        </Select.Trigger>
                        <Select.Content>
                            {#each tenants as tenant}
                                <Select.Item value={tenant.id}>{tenant.name}</Select.Item>
                            {/each}
                        </Select.Content>
                    </Select.Root>
                    <input type="hidden" name="tenantId" value={editTask.tenantId} />
                </div>
                <div class="grid gap-2">
                    <Label>Assign to</Label>
                    <Select.Root type="single" value={editTask.assigneeId} onValueChange={(v) => (editTask.assigneeId = v)} disabled={!editTask.tenantId}>
                        <Select.Trigger class="w-full">
                            {editTask.assigneeId ? editAvailableStaff.find(s => s.id === editTask.assigneeId)?.name : 'Unassigned'}
                        </Select.Trigger>
                        <Select.Content>
                            {#each editAvailableStaff as staff}
                                <Select.Item value={staff.id}>{staff.name}</Select.Item>
                            {/each}
                        </Select.Content>
                    </Select.Root>
                    <input type="hidden" name="assigneeId" value={editTask.assigneeId} />
                </div>
                {/if}
            </div>
            
            <div class="grid gap-2 mt-2">
                <Label>Status</Label>
                <Select.Root type="single" value={editTask.status} onValueChange={(v) => (editTask.status = v)}>
                    <Select.Trigger class="w-full capitalize">{editTask.status.replace('_', ' ')}</Select.Trigger>
                    <Select.Content>
                        <Select.Item value="todo">To Do</Select.Item>
                        <Select.Item value="in_progress">In Progress</Select.Item>
                        <Select.Item value="done">Done</Select.Item>
                    </Select.Content>
                </Select.Root>
                <input type="hidden" name="status" value={editTask.status} />
            </div>
        </div>
        <Dialog.Footer>
            <Button variant="outline" type="button" onclick={() => (editDialogOpen = false)}>Cancel</Button>
            <Button type="submit" disabled={!editTask.title || (!editTask.tenantId && !isSuperAdmin && !isStaff)}>Save Changes</Button>
        </Dialog.Footer>
        </form>
    </Dialog.Content>
</Dialog.Root>

{#if !isStaff}
<!-- Delete Dialog -->
<Dialog.Root bind:open={deleteDialogOpen}>
    <Dialog.Content class="sm:max-w-[440px]">
        <form method="POST" action="?/delete" use:enhance={() => {
            return async ({ update, result }) => {
                if (result.type === 'success') deleteDialogOpen = false;
                update();
            };
        }}>
        <Dialog.Header><Dialog.Title>Delete Task</Dialog.Title></Dialog.Header>
        <input type="hidden" name="id" value={deleteTaskId} />
        <Dialog.Footer class="mt-4">
            <Button variant="outline" type="button" onclick={() => (deleteDialogOpen = false)}>Cancel</Button>
            <Button variant="destructive" type="submit">Delete</Button>
        </Dialog.Footer>
        </form>
    </Dialog.Content>
</Dialog.Root>
{/if}