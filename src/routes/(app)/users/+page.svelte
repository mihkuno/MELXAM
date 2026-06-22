<script lang="ts">
    import * as Table from "$lib/components/ui/table/index.js";
    import * as Select from "$lib/components/ui/select/index.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import { Button } from "$lib/components/ui/button/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Label } from "$lib/components/ui/label/index.js";
    import PlusIcon from '@lucide/svelte/icons/plus';
    import { enhance } from '$app/forms';

    let { data, form } = $props();

    let dialogOpen = $state(false);

    let newUser = $state({
        name: '',
        email: '',
        role: 'staff',
        tenantId: '',
    });

    let tenants = $derived(data.tenants || []);
    let users = $derived(data.users || []);

    const assignableRoles = [
        { value: 'admin', label: 'Admin' },
        { value: 'staff', label: 'Staff' },
    ];

    let selectedTenantFilter = $state('all');
    let filteredUsers = $derived(
        selectedTenantFilter === 'all' 
            ? users 
            : users.filter(u => u.tenant_id === selectedTenantFilter)
    );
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
                New User
            </Button>
        </Dialog.Trigger>

        <Dialog.Content class="sm:max-w-[440px]">
            <form method="POST" use:enhance={() => {
                return async ({ update, result }) => {
                    if (result.type === 'success') {
                        dialogOpen = false;
                        newUser = { name: '', email: '', role: 'staff', tenantId: '' };
                    }
                    update();
                };
            }}>
            <Dialog.Header>
                <Dialog.Title>New User</Dialog.Title>
                <Dialog.Description>
                    Add a user and assign them to a tenant and role.
                </Dialog.Description>
            </Dialog.Header>

            <div class="grid gap-4 py-4">
                <div class="grid gap-2">
                    <Label for="user-name">Full Name</Label>
                    <Input
                        id="user-name"
                        name="name"
                        placeholder="e.g. Maria Santos"
                        bind:value={newUser.name}
                    />
                </div>

                <div class="grid gap-2">
                    <Label for="user-email">Email</Label>
                    <Input
                        id="user-email"
                        name="email"
                        type="email"
                        placeholder="maria@company.com"
                        bind:value={newUser.email}
                    />
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div class="grid gap-2">
                        <Label>Tenant</Label>
                        <Select.Root
                            type="single"
                            value={newUser.tenantId}
                            onValueChange={(v) => (newUser.tenantId = v)}
                        >
                            <Select.Trigger class="w-full">
                                {newUser.tenantId
                                    ? tenants.find(t => t.id === newUser.tenantId)?.name
                                    : 'Select tenant'}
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
                        <Select.Root
                            type="single"
                            value={newUser.role}
                            onValueChange={(v) => (newUser.role = v)}
                        >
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
                <Button variant="outline" type="button" onclick={() => (dialogOpen = false)}>Cancel</Button>
                <Button
                    type="submit"
                    disabled={!newUser.name || !newUser.email || !newUser.tenantId}
                >
                    Create User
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
                <Table.Cell>{user.tenant_name}</Table.Cell>
                <Table.Cell>
                    <span class="text-xs font-medium text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full capitalize">
                        {user.role}
                    </span>
                </Table.Cell>
                <Table.Cell>
                    <Button variant="ghost" size="sm" class="h-7 w-7 p-0 cursor-pointer">
                        ···
                    </Button>
                </Table.Cell>
            </Table.Row>
            {/each}
        </Table.Body>
    </Table.Root>
</div>