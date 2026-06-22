import { db } from "$lib/server/db";
import { v4 as uuid } from "uuid";
import type { PageServerLoad, Actions } from "./$types";
import { fail } from "@sveltejs/kit";

export const load: PageServerLoad = async () => {
    const [users] = await db.query(`
        SELECT u.*, t.name AS tenant_name
        FROM users u
        LEFT JOIN tenants t ON t.id = u.tenant_id
        ORDER BY u.name
    `);
    const [tenants] = await db.query(`SELECT * FROM tenants ORDER BY name`);
    return { users: users as any[], tenants: tenants as any[] };
};

export const actions: Actions = {
    default: async ({ request }) => {
        const formData = await request.formData();
        const name = formData.get("name")?.toString();
        const email = formData.get("email")?.toString();
        const role = formData.get("role")?.toString();
        const tenantId = formData.get("tenantId")?.toString();

        if (!name || !email || !tenantId) {
            return fail(400, { missing: true });
        }

        await db.query(
            `
            INSERT INTO users
            (id,name,email,role,tenant_id)
            VALUES (?,?,?,?,?)
            `,
            [
                uuid(),
                name,
                email,
                role || 'staff',
                tenantId
            ]
        );

        return { success: true };
    }
};