// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
            user: {
                id: string;
                name: string;
                email: string;
                role: 'super_admin' | 'admin' | 'staff';
                tenant_id: string | null;
            } | null;
        }
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
