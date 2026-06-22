import { json } from "@sveltejs/kit";
import { db } from "$lib/server/db";

export async function GET({ params }) {
    const [rows]: any = await db.query(
        `
        SELECT
            u.*,
            t.name AS tenant_name
        FROM users u
        LEFT JOIN tenants t
            ON t.id = u.tenant_id
        WHERE u.id = ?
        `,
        [params.id]
    );

    if (rows.length === 0) {
        return json(
            { error: "User not found" },
            { status: 404 }
        );
    }

    return json(rows[0]);
}

export async function PUT({ params, request }) {
    const data = await request.json();

    await db.query(
        `
        UPDATE users
        SET
            name = ?,
            email = ?,
            role = ?,
            tenant_id = ?,
            avatar = ?
        WHERE id = ?
        `,
        [
            data.name,
            data.email,
            data.role,
            data.tenantId,
            data.avatar ?? null,
            params.id
        ]
    );

    return json({
        success: true,
        message: "User updated"
    });
}

export async function DELETE({ params }) {
    const [result]: any = await db.query(
        `
        DELETE FROM users
        WHERE id = ?
        `,
        [params.id]
    );

    return json({
        success: true,
        affectedRows: result.affectedRows
    });
}