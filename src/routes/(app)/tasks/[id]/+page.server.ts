import { json } from "@sveltejs/kit";
import { db } from "$lib/server/db";

export async function GET({ params }) {
    const [rows]: any = await db.query(
        `
        SELECT
            t.*,
            u.name AS assignee_name,
            tn.name AS tenant_name
        FROM tasks t
        LEFT JOIN users u
            ON u.id = t.assignee_id
        LEFT JOIN tenants tn
            ON tn.id = t.tenant_id
        WHERE t.id = ?
        `,
        [params.id]
    );

    if (rows.length === 0) {
        return json(
            { error: "Task not found" },
            { status: 404 }
        );
    }

    return json(rows[0]);
}

export async function PUT({ params, request }) {
    const data = await request.json();

    await db.query(
        `
        UPDATE tasks
        SET
            title = ?,
            description = ?,
            status = ?,
            priority = ?,
            assignee_id = ?,
            tenant_id = ?
        WHERE id = ?
        `,
        [
            data.title,
            data.description,
            data.status,
            data.priority,
            data.assigneeId,
            data.tenantId,
            params.id
        ]
    );

    return json({
        success: true,
        message: "Task updated"
    });
}

export async function DELETE({ params }) {
    const [result]: any = await db.query(
        `
        DELETE FROM tasks
        WHERE id = ?
        `,
        [params.id]
    );

    return json({
        success: true,
        affectedRows: result.affectedRows
    });
}