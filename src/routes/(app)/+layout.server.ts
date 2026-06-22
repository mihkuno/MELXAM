import { db } from "$lib/server/db";
import type { ServerLoadEvent } from "@sveltejs/kit";

export async function load({ cookies }: ServerLoadEvent) {
    const [users] = await db.query(`
        SELECT u.*, t.name AS tenant_name
        FROM users u
        LEFT JOIN tenants t ON t.id = u.tenant_id
        ORDER BY u.name
    `);

    let currentUserId = cookies.get("currentUserId");

    if (!currentUserId && Array.isArray(users) && users.length > 0) {
        currentUserId = users[0].id;
        cookies.set("currentUserId", currentUserId as string, { path: '/' });
    }

    return {
        users: users as any[],
        currentUserId: currentUserId || null
    };
}
