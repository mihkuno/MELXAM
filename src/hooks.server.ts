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
    
    if (!currentUserId) {
        // Auto-login first user for development
        const [allUsers] = await db.query(`SELECT id FROM users ORDER BY name LIMIT 1`);
        if ((allUsers as any[]).length > 0) {
            currentUserId = (allUsers as any[])[0].id;
            event.cookies.set('currentUserId', currentUserId as string, { path: '/' });
        }
    }

    if (currentUserId) {
        const [userRows] = await db.query(
            `SELECT id, name, email, role, tenant_id FROM users WHERE id = ?`,
            [currentUserId]
        );
        const rows = userRows as any[];
        event.locals.user = rows.length > 0 ? rows[0] : null;
    } else {
        event.locals.user = null;
    }

    const response = await resolve(event);
    return response;
};
