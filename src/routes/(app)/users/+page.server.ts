import { db } from "$lib/server/db";
import { v4 as uuid } from "uuid";
import type { PageServerLoad, Actions } from "./$types";
import { fail, error } from "@sveltejs/kit";

export const load: PageServerLoad = async ({ locals }) => {
    const user = locals.user;
    if (!user) throw error(401, 'Unauthorized');
    if (user.role === 'staff') throw error(403, 'Forbidden');

    let userRows;
    let tenantRows;
    
    if (user.role === 'super_admin') {
        [userRows] = await db.query(`
            SELECT u.*, t.name AS tenant_name
            FROM users u
            LEFT JOIN tenants t ON t.id = u.tenant_id
            ORDER BY u.name
        `);
        [tenantRows] = await db.query(`SELECT * FROM tenants ORDER BY name`);
    } else {
        [userRows] = await db.query(`
            SELECT u.*, t.name AS tenant_name
            FROM users u
            LEFT JOIN tenants t ON t.id = u.tenant_id
            WHERE u.tenant_id = ?
            ORDER BY u.name
        `, [user.tenant_id]);
        [tenantRows] = await db.query(`SELECT * FROM tenants WHERE id = ? ORDER BY name`, [user.tenant_id]);
    }
    
    return { users: userRows as any[], tenants: tenantRows as any[] };
};

export const actions: Actions = {
    create: async ({ request, locals }) => {
        const user = locals.user;
        if (!user || user.role === 'staff') return fail(403, { message: 'Forbidden' });
        
        const formData = await request.formData();
        const name = formData.get("name")?.toString();
        const email = formData.get("email")?.toString();
        let role = formData.get("role")?.toString();
        let tenantId = formData.get("tenantId")?.toString();

        if (user.role === 'admin') {
            tenantId = user.tenant_id || '';
            if (role === 'super_admin') role = 'staff';
        }

        if (!name || !email || (!tenantId && user.role !== 'super_admin')) return fail(400, { missing: true });

        await db.query(
            `INSERT INTO users (id,name,email,role,tenant_id) VALUES (?,?,?,?,?)`,
            [uuid(), name, email, role || 'staff', tenantId || null]
        );
        return { success: true };
    },
    edit: async ({ request, locals }) => {
        const user = locals.user;
        if (!user || user.role === 'staff') return fail(403, { message: 'Forbidden' });

        const formData = await request.formData();
        const id = formData.get("id")?.toString();
        const name = formData.get("name")?.toString();
        const email = formData.get("email")?.toString();
        let role = formData.get("role")?.toString();
        let tenantId = formData.get("tenantId")?.toString();

        if (user.role === 'admin') {
            tenantId = user.tenant_id || '';
            if (role === 'super_admin') role = 'staff';
            const [check] = await db.query(`SELECT tenant_id FROM users WHERE id=?`, [id]);
            if (!(check as any[]).length || (check as any[])[0].tenant_id !== user.tenant_id) {
                return fail(403, { message: 'Forbidden' });
            }
        }

        if (!id || !name || !email || (!tenantId && user.role !== 'super_admin')) return fail(400, { missing: true });

        await db.query(`UPDATE users SET name=?, email=?, role=?, tenant_id=? WHERE id=?`, [name, email, role, tenantId || null, id]);
        return { success: true };
    },
    delete: async ({ request, locals }) => {
        const user = locals.user;
        if (!user || user.role === 'staff') return fail(403, { message: 'Forbidden' });
        
        const formData = await request.formData();
        const id = formData.get("id")?.toString();
        if (!id) return fail(400, { missing: true });

        if (user.role === 'admin') {
            const [check] = await db.query(`SELECT tenant_id FROM users WHERE id=?`, [id]);
            if (!(check as any[]).length || (check as any[])[0].tenant_id !== user.tenant_id) {
                return fail(403, { message: 'Forbidden' });
            }
        }

        await db.query(`DELETE FROM users WHERE id=?`, [id]);
        return { success: true };
    }
};