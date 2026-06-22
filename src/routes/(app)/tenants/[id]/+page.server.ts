import { json } from "@sveltejs/kit";
import { db } from "$lib/server/db";

export async function GET({ params }) {
    const [rows]: any = await db.query(
        `
        SELECT *
        FROM tenants
        WHERE id = ?
        `,
        [params.id]
    );

    if (rows.length === 0) {
        return json(
            { error: "Tenant not found" },
            { status: 404 }
        );
    }

    return json(rows[0]);
}

export async function PUT({ params, request }) {
    const data = await request.json();

    await db.query(
        `
        UPDATE tenants
        SET
            name = ?,
            slug = ?,
            contact_email = ?
        WHERE id = ?
        `,
        [
            data.name,
            data.slug,
            data.contactEmail,
            params.id
        ]
    );

    return json({
        success: true,
        message: "Tenant updated"
    });
}

export async function DELETE({ params }) {
    const [result]: any = await db.query(
        `
        DELETE FROM tenants
        WHERE id = ?
        `,
        [params.id]
    );

    return json({
        success: true,
        affectedRows: result.affectedRows
    });
}