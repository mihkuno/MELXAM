import { db } from "$lib/server/db";
import { v4 as uuid } from "uuid";
import type { PageServerLoad, Actions } from "./$types";
import { fail, error } from "@sveltejs/kit";

export const load: PageServerLoad = async ({ locals }) => {
    const user = locals.user;
    if (!user) throw error(401, 'Unauthorized');

    let rows;
    if (user.role === 'super_admin') {
        [rows] = await db.query("SELECT * FROM tenants ORDER BY name");
    } else {
        [rows] = await db.query("SELECT * FROM tenants WHERE id = ? ORDER BY name", [user.tenant_id]);
    }
    return { tenants: rows as any[] };
};

export const actions: Actions = {
    create: async ({ request, locals }) => {
        if (locals.user?.role !== 'super_admin') return fail(403, { message: 'Forbidden' });
        const formData = await request.formData();
        const name = formData.get("name")?.toString();
        const slug = formData.get("slug")?.toString();
        const contactEmail = formData.get("contactEmail")?.toString();

        if (!name || !slug) return fail(400, { missing: true });

        await db.query(
            `INSERT INTO tenants (id,name,slug,contact_email) VALUES (?,?,?,?)`,
            [uuid(), name, slug, contactEmail || null]
        );
        return { success: true };
    },
    edit: async ({ request, locals }) => {
        if (locals.user?.role !== 'super_admin') return fail(403, { message: 'Forbidden' });
        const formData = await request.formData();
        const id = formData.get("id")?.toString();
        const name = formData.get("name")?.toString();
        const slug = formData.get("slug")?.toString();
        const contactEmail = formData.get("contactEmail")?.toString();
        
        if (!id || !name || !slug) return fail(400, { missing: true });

        await db.query(`UPDATE tenants SET name=?, slug=?, contact_email=? WHERE id=?`, [name, slug, contactEmail || null, id]);
        return { success: true };
    },
    delete: async ({ request, locals }) => {
        if (locals.user?.role !== 'super_admin') return fail(403, { message: 'Forbidden' });
        const formData = await request.formData();
        const id = formData.get("id")?.toString();
        if (!id) return fail(400, { missing: true });

        await db.query(`DELETE FROM tenants WHERE id=?`, [id]);
        return { success: true };
    }
};