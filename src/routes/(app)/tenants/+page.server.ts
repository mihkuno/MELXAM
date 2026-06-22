import { db } from "$lib/server/db";
import { v4 as uuid } from "uuid";
import type { PageServerLoad, Actions } from "./$types";
import { fail } from "@sveltejs/kit";

export const load: PageServerLoad = async () => {
    const [rows] = await db.query(
        "SELECT * FROM tenants ORDER BY name"
    );
    return { tenants: rows as any[] };
};

export const actions: Actions = {
    default: async ({ request }) => {
        const formData = await request.formData();
        const name = formData.get("name")?.toString();
        const slug = formData.get("slug")?.toString();
        const contactEmail = formData.get("contactEmail")?.toString();

        if (!name || !slug) {
            return fail(400, { name, missing: true });
        }

        await db.query(
            `
            INSERT INTO tenants
            (id,name,slug,contact_email)
            VALUES (?,?,?,?)
            `,
            [
                uuid(),
                name,
                slug,
                contactEmail || null
            ]
        );

        return { success: true };
    }
};