import { db } from "$lib/server/db";
import { json, error } from "@sveltejs/kit";
import { v4 as uuid } from "uuid";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request, locals }) => {
    const user = locals.user;
    if (!user) throw error(401, 'Unauthorized');

    const body = await request.json();
    const { message } = body;
    if (!message) throw error(400, 'Missing message');

    // 1. Save user message
    const userMessageId = uuid();
    await db.query(`
        INSERT INTO chat_messages (id, user_id, role, content)
        VALUES (?, ?, 'user', ?)
    `, [userMessageId, user.id, message]);

    // 2. Load recent history for context
    const [historyRows] = await db.query(`
        SELECT role, content
        FROM chat_messages
        WHERE user_id = ?
        ORDER BY created_at ASC
        LIMIT 20
    `, [user.id]);

    const messages = [
        { role: 'system', content: `You are TaskFlow, a helpful task management assistant. The user's name is ${user.name}. Keep responses concise and helpful.` },
        ...(historyRows as any[]).map(row => ({ role: row.role, content: row.content }))
    ];

    // 3. Call Ollama
    let assistantContent = "I'm sorry, I couldn't connect to my AI backend.";
    try {
        const ollamaUrl = process.env.OLLAMA_URL ?? "http://localhost:11434";
        const ollamaModel = process.env.OLLAMA_MODEL ?? "smollm:135m";
        const ollamaRes = await fetch(`${ollamaUrl}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: ollamaModel,
                messages,
                stream: false
            })
        });
        
        if (ollamaRes.ok) {
            const data = await ollamaRes.json();
            assistantContent = data.message?.content || "No response received.";
        } else {
            console.error("Ollama error:", await ollamaRes.text());
        }
    } catch (e) {
        console.error("Failed to fetch Ollama:", e);
    }

    // 4. Save assistant message
    const assistantMessageId = uuid();
    await db.query(`
        INSERT INTO chat_messages (id, user_id, role, content)
        VALUES (?, ?, 'assistant', ?)
    `, [assistantMessageId, user.id, assistantContent]);

    return json({
        id: assistantMessageId,
        role: 'assistant',
        content: assistantContent,
        created_at: new Date().toISOString()
    });
};
