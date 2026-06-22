import { db } from "$lib/server/db";
import type { ServerLoadEvent } from "@sveltejs/kit";

export async function load({ locals }: ServerLoadEvent) {
    const [users] = await db.query(`
        SELECT u.*, t.name AS tenant_name
        FROM users u
        LEFT JOIN tenants t ON t.id = u.tenant_id
        ORDER BY u.name
    `);

    return {
        users: users as any[],
        currentUserId: locals.user?.id || null,
        currentUser: locals.user || null
    };
}
