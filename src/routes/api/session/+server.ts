import { json } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

export async function POST({ request, cookies }: RequestEvent) {
    const { userId } = await request.json();
    cookies.set("currentUserId", userId, { path: '/' });
    return json({ success: true });
}
