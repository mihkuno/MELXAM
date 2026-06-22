<script lang="ts">
    import * as Table from "$lib/components/ui/table/index.js";
    import * as Select from "$lib/components/ui/select/index.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import { Button } from "$lib/components/ui/button/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Label } from "$lib/components/ui/label/index.js";
    import { Textarea } from "$lib/components/ui/textarea/index.js";
    import PlusIcon from '@lucide/svelte/icons/plus';
    import { enhance } from '$app/forms';

    let { data, form } = $props();

    let dialogOpen = $state(false);

    let newTask = $state({
        title: '',
        tenantId: '',
        assigneeId: '',
        status: 'todo',
        priority: 'medium',
    });

    let tenants = $derived(data.tenants || []);
    let allUsers = $derived(data.users || []);
    let tasks = $derived(data.tasks || []);

    let availableStaff = $derived(
        newTask.tenantId ? allUsers.filter(u => u.tenant_id === newTask.tenantId) : []
    );
    
    let selectedTenantFilter = $state('all');
    let filteredTasks = $derived(
        selectedTenantFilter === 'all'
            ? tasks
            : tasks.filter(t => t.tenant_id === selectedTenantFilter)
    );

    function handleTenantChange(value: string) {
        newTask.tenantId = value;
        newTask.assigneeId = ''; // reset assignee when tenant changes
    }
</script>

<div class="flex gap-2 mb-4">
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

    <Dialog.Root bind:open={dialogOpen}>
        <Dialog.Trigger>
            <Button variant="outline" class="pr-4 cursor-pointer">
                <PlusIcon />
                New Task
            </Button>
        </Dialog.Trigger>

        <Dialog.Content class="sm:max-w-[480px]">
            <form method="POST" use:enhance={() => {
                return async ({ update, result }) => {
                    if (result.type === 'success') {
                        dialogOpen = false;
                        newTask = { title: '', tenantId: '', assigneeId: '', status: 'todo', priority: 'medium' };
                    }
                    update();
                };
            }}>
            <Dialog.Header>
                <Dialog.Title>New Task</Dialog.Title>
                <Dialog.Description>
                    Fill in the details below. Assign a tenant first to load available staff.
                </Dialog.Description>
            </Dialog.Header>

            <div class="grid gap-4 py-4">
                <div class="grid gap-2">
                    <Label for="task-title">Title</Label>
                    <Input
                        id="task-title"
                        name="title"
                        placeholder="e.g. Finalize Q3 Report"
                        bind:value={newTask.title}
                    />
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div class="grid gap-2">
                        <Label>Tenant</Label>
                        <Select.Root
                            type="single"
                            value={newTask.tenantId}
                            onValueChange={handleTenantChange}
                        >
                            <Select.Trigger class="w-full">
                                {newTask.tenantId
                                    ? tenants.find(t => t.id === newTask.tenantId)?.name
                                    : 'Select tenant'}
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
                        <Select.Root
                            type="single"
                            value={newTask.assigneeId}
                            onValueChange={(v) => (newTask.assigneeId = v)}
                            disabled={!newTask.tenantId}
                        >
                            <Select.Trigger class="w-full">
                                {newTask.assigneeId
                                    ? availableStaff.find(s => s.id === newTask.assigneeId)?.name
                                    : 'Select staff'}
                            </Select.Trigger>
                            <Select.Content>
                                {#each availableStaff as staff}
                                    <Select.Item value={staff.id}>{staff.name}</Select.Item>
                                {/each}
                            </Select.Content>
                        </Select.Root>
                        <input type="hidden" name="assigneeId" value={newTask.assigneeId} />
                    </div>
                </div>
            </div>

            <Dialog.Footer>
                <Button variant="outline" type="button" onclick={() => (dialogOpen = false)}>Cancel</Button>
                <Button type="submit" disabled={!newTask.title || !newTask.tenantId}>
                    Create Task
                </Button>
            </Dialog.Footer>
            </form>
        </Dialog.Content>
    </Dialog.Root>
</div>

<div class="w-full overflow-x-auto">
    <Table.Root class="w-full table-fixed min-w-[480px]">
        <Table.Header>
            <Table.Row>
                <Table.Head class="w-[40%]">Title</Table.Head>
                <Table.Head class="w-[15%]">Assignee</Table.Head>
                <Table.Head class="w-[15%]">Tenant</Table.Head>
                <Table.Head class="w-[15%]">Status</Table.Head>
            </Table.Row>
        </Table.Header>

        <Table.Body>
            {#each filteredTasks as task}
            <Table.Row>
                <Table.Cell class="font-medium break-words whitespace-normal">
                    {task.title}
                </Table.Cell>
                <Table.Cell>{task.assignee_name || 'Unassigned'}</Table.Cell>
                <Table.Cell>{task.tenant_name}</Table.Cell>
                <Table.Cell>
                    <Select.Root type="single" value={task.status}>
                        <Select.Trigger class="w-full flex items-center gap-1">
                            <span class="min-w-0 flex-1 truncate text-left capitalize">{task.status.replace('_', ' ')}</span>
                        </Select.Trigger>
                        <Select.Content>
                            <Select.Item value="in_progress">In Progress</Select.Item>
                            <Select.Item value="todo">To Do</Select.Item>
                            <Select.Item value="done">Done</Select.Item>
                        </Select.Content>
                    </Select.Root>
                </Table.Cell>
            </Table.Row>
            {/each}
        </Table.Body>
    </Table.Root>
</div>