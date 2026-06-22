<script lang="ts">
	import { Button } from "$lib/components/ui/button/index.js";
	import * as Card from "$lib/components/ui/card/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import {
		FieldGroup,
		Field,
		FieldLabel,
	} from "$lib/components/ui/field/index.js";

	const id = $props.id();
	let email = $state("");
	let passw = $state("");
	let error = $state("");

	function handleLogin() {
		console.log(email, passw);
	}

</script>

<div class="flex h-screen w-full items-center justify-center px-4">
	

	<Card.Root class="mx-auto w-full max-w-sm">
		
		<!-- header -->
		<Card.Header>
			<Card.Title class="text-2xl">Login</Card.Title>
			<Card.Description>Enter your credentials below to login</Card.Description>
		</Card.Header>
		
		<Card.Content>
			
			<!-- error -->
			{#if error}
				<div class="p-2 text-center">
					<p class="text-xs font-semibold italic text-red-500">
						{error}
					</p>
				</div>
			{/if}

			<FieldGroup>
				
				<!-- email -->
				<Field>
					<FieldLabel for="email-{id}">Email</FieldLabel>
					<Input id="email-{id}" type="email"  bind:value={email} placeholder="m@example.com" />
				</Field>
				
				<!--password  -->
				<Field>
					<div class="flex items-center">
						<FieldLabel for="password-{id}">Password</FieldLabel>
					</div>
					<Input id="password-{id}" type="password" bind:value={passw} />
				</Field>
				
				<!-- button -->
				<Field>
					<Button type="submit" class="w-full" onclick={handleLogin}>Login</Button>
				</Field>
		
			</FieldGroup>
		</Card.Content>
	</Card.Root>

</div>




