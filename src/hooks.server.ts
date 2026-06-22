import type { Handle } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { v4 as uuid } from 'uuid';

export const handle: Handle = async ({ event, resolve }) => {
    // 1. Ensure default super_admin exists
    const [existingUsers] = await db.query(`SELECT id FROM users LIMIT 1`);
    if (!(existingUsers as any[]).length) {
        await db.query(
            `INSERT INTO users (id, name, email, role, tenant_id) VALUES (?, ?, ?, ?, ?)`,
            [uuid(), 'Super Admin', 'admin@taskflow.com', 'super_admin', null]
        );
    }

    // 2. Authenticate session
    let currentUserId = event.cookies.get('currentUserId');
    let user = null;

    if (currentUserId) {
        const [userRows] = await db.query(
            `SELECT id, name, email, role, tenant_id FROM users WHERE id = ?`,
            [currentUserId]
        );
        const rows = userRows as any[];
        if (rows.length > 0) {
            user = rows[0];
        }
    }

    if (!user) {
        // Auto-login first user for development (handles missing cookie AND invalid/stale cookie)
        const [allUsers] = await db.query(`SELECT id, name, email, role, tenant_id FROM users ORDER BY name LIMIT 1`);
        if ((allUsers as any[]).length > 0) {
            user = (allUsers as any[])[0];
            event.cookies.set('currentUserId', user.id as string, { path: '/' });
        }
    }

    event.locals.user = user;

    const response = await resolve(event);
    return response;
};
