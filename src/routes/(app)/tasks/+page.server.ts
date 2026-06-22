import { db } from "$lib/server/db";
import { v4 as uuid } from "uuid";
import type { PageServerLoad, Actions } from "./$types";
import { fail } from "@sveltejs/kit";

export const load: PageServerLoad = async () => {
    const [tasks] = await db.query(`
        SELECT
            tasks.*,
            users.name AS assignee_name,
            tenants.name AS tenant_name
        FROM tasks
        LEFT JOIN users
            ON users.id = tasks.assignee_id
        LEFT JOIN tenants
            ON tenants.id = tasks.tenant_id
        ORDER BY tasks.created_at DESC
    `);
    const [tenants] = await db.query(`SELECT * FROM tenants ORDER BY name`);
    const [users] = await db.query(`SELECT * FROM users ORDER BY name`);

    return { 
        tasks: tasks as any[],
        tenants: tenants as any[],
        users: users as any[]
    };
};

export const actions: Actions = {
    default: async ({ request }) => {
        const formData = await request.formData();
        const tenantId = formData.get("tenantId")?.toString();
        const assigneeId = formData.get("assigneeId")?.toString();
        const title = formData.get("title")?.toString();
        const status = formData.get("status")?.toString() || 'todo';
        const priority = formData.get("priority")?.toString() || 'medium';

        if (!title || !tenantId) {
            return fail(400, { missing: true });
        }

        await db.query(
            `
            INSERT INTO tasks
            (id, tenant_id, assignee_id, title, status, priority)
            VALUES (?,?,?,?,?,?)
            `,
            [
                uuid(),
                tenantId,
                assigneeId || null,
                title,
                status,
                priority
            ]
        );

        return { success: true };
    }
};