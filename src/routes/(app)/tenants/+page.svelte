<script lang="ts">
    import * as Table from "$lib/components/ui/table/index.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import { Button } from "$lib/components/ui/button/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Label } from "$lib/components/ui/label/index.js";
    import PlusIcon from '@lucide/svelte/icons/plus';
    import { enhance } from '$app/forms';

    let { data, form } = $props();

    let dialogOpen = $state(false);

    let newTenant = $state({
        name: '',
        slug: '',
        contactEmail: '',
    });

    // Auto-generate slug from name
    function handleNameInput(e: Event) {
        const value = (e.target as HTMLInputElement).value;
        newTenant.name = value;
        newTenant.slug = value
            .toLowerCase()
            .trim()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '');
    }
</script>

<div class="flex gap-2 mb-4">
    <Dialog.Root bind:open={dialogOpen}>
        <Dialog.Trigger>
            <Button variant="outline" class="pr-4 cursor-pointer">
                <PlusIcon />
                New Tenant
            </Button>
        </Dialog.Trigger>

        <Dialog.Content class="sm:max-w-[440px]">
            <form method="POST" use:enhance={() => {
                return async ({ update, result }) => {
                    if (result.type === 'success') {
                        dialogOpen = false;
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
                        oninput={handleNameInput}
                    />
                    <input type="hidden" name="slug" value={newTenant.slug} />
                </div>

            </div>

            <Dialog.Footer>
                <Button variant="outline" type="button" onclick={() => (dialogOpen = false)}>Cancel</Button>
                <Button
                    type="submit"
                    disabled={!newTenant.name || !newTenant.slug}
                >
                    Create Tenant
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
                <Table.Head class="w-[5%]"></Table.Head>
            </Table.Row>
        </Table.Header>

        <Table.Body>
            {#each data.tenants as tenant}
            <Table.Row>
                <Table.Cell class="font-medium">{tenant.name}</Table.Cell>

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