import { db } from "$lib/server/db";
import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
    const user = locals.user;
    if (!user) throw error(401, 'Unauthorized');

    const [messages] = await db.query(`
        SELECT id, role, content, created_at
        FROM chat_messages
        WHERE user_id = ?
        ORDER BY created_at ASC
    `, [user.id]);

    return {
        messages: (messages as any[]).map(msg => ({
            ...msg,
            created_at: new Date(msg.created_at).toISOString()
        }))
    };
};
