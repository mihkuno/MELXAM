import { db } from "$lib/server/db";
import { v4 as uuid } from "uuid";
import type { PageServerLoad, Actions } from "./$types";
import { fail, error } from "@sveltejs/kit";

export const load: PageServerLoad = async ({ locals }) => {
    const user = locals.user;
    if (!user) throw error(401, 'Unauthorized');

    let taskRows;
    let tenantRows;
    let userRows;

    if (user.role === 'super_admin') {
        [taskRows] = await db.query(`
            SELECT tasks.*, users.name AS assignee_name, tenants.name AS tenant_name
            FROM tasks
            LEFT JOIN users ON users.id = tasks.assignee_id
            LEFT JOIN tenants ON tenants.id = tasks.tenant_id
            ORDER BY tasks.created_at DESC
        `);
        [tenantRows] = await db.query(`SELECT * FROM tenants ORDER BY name`);
        [userRows] = await db.query(`SELECT * FROM users ORDER BY name`);
    } else if (user.role === 'admin') {
        [taskRows] = await db.query(`
            SELECT tasks.*, users.name AS assignee_name, tenants.name AS tenant_name
            FROM tasks
            LEFT JOIN users ON users.id = tasks.assignee_id
            LEFT JOIN tenants ON tenants.id = tasks.tenant_id
            WHERE tasks.tenant_id = ?
            ORDER BY tasks.created_at DESC
        `, [user.tenant_id]);
        [tenantRows] = await db.query(`SELECT * FROM tenants WHERE id = ? ORDER BY name`, [user.tenant_id]);
        [userRows] = await db.query(`SELECT * FROM users WHERE tenant_id = ? ORDER BY name`, [user.tenant_id]);
    } else {
        [taskRows] = await db.query(`
            SELECT tasks.*, users.name AS assignee_name, tenants.name AS tenant_name
            FROM tasks
            LEFT JOIN users ON users.id = tasks.assignee_id
            LEFT JOIN tenants ON tenants.id = tasks.tenant_id
            WHERE tasks.assignee_id = ?
            ORDER BY tasks.created_at DESC
        `, [user.id]);
        [tenantRows] = await db.query(`SELECT * FROM tenants WHERE id = ? ORDER BY name`, [user.tenant_id]);
        [userRows] = await db.query(`SELECT * FROM users WHERE id = ? ORDER BY name`, [user.id]);
    }

    return { 
        tasks: taskRows as any[],
        tenants: tenantRows as any[],
        users: userRows as any[]
    };
};

export const actions: Actions = {
    create: async ({ request, locals }) => {
        const user = locals.user;
        if (!user || user.role === 'staff') return fail(403, { message: 'Forbidden' });

        const formData = await request.formData();
        let tenantId = formData.get("tenantId")?.toString();
        const assigneeId = formData.get("assigneeId")?.toString();
        const title = formData.get("title")?.toString();
        const status = formData.get("status")?.toString() || 'todo';
        const priority = formData.get("priority")?.toString() || 'medium';

        if (user.role === 'admin') {
            tenantId = user.tenant_id || '';
            if (assigneeId) {
                const [check] = await db.query(`SELECT tenant_id FROM users WHERE id=?`, [assigneeId]);
                if (!(check as any[]).length || (check as any[])[0].tenant_id !== user.tenant_id) {
                    return fail(403, { message: 'Forbidden' });
                }
            }
        }

        if (!title || (!tenantId && user.role !== 'super_admin')) return fail(400, { missing: true });

        await db.query(
            `INSERT INTO tasks (id, tenant_id, assignee_id, title, status, priority) VALUES (?,?,?,?,?,?)`,
            [uuid(), tenantId || null, assigneeId || null, title, status, priority]
        );
        return { success: true };
    },
    edit: async ({ request, locals }) => {
        const user = locals.user;
        if (!user) return fail(401, { message: 'Unauthorized' });

        const formData = await request.formData();
        const id = formData.get("id")?.toString();
        let tenantId = formData.get("tenantId")?.toString();
        let assigneeId = formData.get("assigneeId")?.toString();
        let title = formData.get("title")?.toString();
        const status = formData.get("status")?.toString() || 'todo';
        const priority = formData.get("priority")?.toString() || 'medium';

        if (!id) return fail(400, { missing: true });

        const [taskRows] = await db.query(`SELECT * FROM tasks WHERE id=?`, [id]);
        if (!(taskRows as any[]).length) return fail(404, { message: 'Not found' });
        const existingTask = (taskRows as any[])[0];

        if (user.role === 'staff') {
            if (existingTask.assignee_id !== user.id) return fail(403, { message: 'Forbidden' });
            tenantId = existingTask.tenant_id;
            assigneeId = existingTask.assignee_id;
            title = existingTask.title;
        } else if (user.role === 'admin') {
            tenantId = user.tenant_id || '';
            if (existingTask.tenant_id !== user.tenant_id) return fail(403, { message: 'Forbidden' });
            if (assigneeId) {
                const [check] = await db.query(`SELECT tenant_id FROM users WHERE id=?`, [assigneeId]);
                if (!(check as any[]).length || (check as any[])[0].tenant_id !== user.tenant_id) {
                    return fail(403, { message: 'Forbidden' });
                }
            }
        }

        if (!title || (!tenantId && user.role !== 'super_admin')) return fail(400, { missing: true });

        await db.query(
            `UPDATE tasks SET tenant_id=?, assignee_id=?, title=?, status=?, priority=? WHERE id=?`,
            [tenantId || null, assigneeId || null, title, status, priority, id]
        );
        return { success: true };
    },
    delete: async ({ request, locals }) => {
        const user = locals.user;
        if (!user || user.role === 'staff') return fail(403, { message: 'Forbidden' });

        const formData = await request.formData();
        const id = formData.get("id")?.toString();
        if (!id) return fail(400, { missing: true });

        if (user.role === 'admin') {
            const [taskRows] = await db.query(`SELECT tenant_id FROM tasks WHERE id=?`, [id]);
            if (!(taskRows as any[]).length || (taskRows as any[])[0].tenant_id !== user.tenant_id) {
                return fail(403, { message: 'Forbidden' });
            }
        }

        await db.query(`DELETE FROM tasks WHERE id=?`, [id]);
        return { success: true };
    }
};