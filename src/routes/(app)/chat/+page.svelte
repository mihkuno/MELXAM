<script lang="ts">
    import { tick, onMount } from 'svelte';
    import { Button } from "$lib/components/ui/button/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import SendIcon from '@lucide/svelte/icons/send';
    import BotIcon from '@lucide/svelte/icons/bot';
    import UserIcon from '@lucide/svelte/icons/user';

    type Message = {
        id: number;
        role: 'user' | 'assistant';
        content: string;
        timestamp: string;
    };

    let input = $state('');
    let loading = $state(false);

    let messages = $state<Message[]>([
        {
            id: 1,
            role: 'assistant',
            content: "Hi! I'm your TaskFlow assistant. I can help you manage tasks, summarize what's overdue, or give you a quick status overview. What do you need?",
            timestamp: '9:01 AM',
        },
        {
            id: 2,
            role: 'user',
            content: "What tasks are currently in progress for the Corp tenant?",
            timestamp: '9:02 AM',
        },
        {
            id: 3,
            role: 'assistant',
            content: "Corp currently has 3 tasks in progress:\n\n• Finalize Q3 Report — assigned to Joe Cruz\n• Update onboarding docs — assigned to Maria Santos\n• Migrate database schema — assigned to Joe Cruz\n\nWould you like to reassign any of these or change their priority?",
            timestamp: '9:02 AM',
        },
        {
            id: 4,
            role: 'user',
            content: "Which tasks are overdue?",
            timestamp: '9:04 AM',
        },
        {
            id: 5,
            role: 'assistant',
            content: "There are 2 overdue tasks across all tenants:\n\n• Acme — Client invoice review (due 3 days ago) — Leo\n• Corp — Server maintenance check (due yesterday) — Joe Cruz\n\nShould I flag these or send a reminder to the assignees?",
            timestamp: '9:04 AM',
        },
    ]);

    let containerEl: HTMLDivElement;

    async function scrollToBottom(smooth = true) {
        await tick();
        containerEl?.scrollTo({
            top: containerEl.scrollHeight,
            behavior: smooth ? 'smooth' : 'instant',
        });
    }

    onMount(() => scrollToBottom(false));

    async function sendMessage() {
        const text = input.trim();
        if (!text || loading) return;

        const userMsg: Message = {
            id: Date.now(),
            role: 'user',
            content: text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        messages = [...messages, userMsg];
        input = '';
        loading = true;
        scrollToBottom();

        // TODO: replace with real POST to /api/chat (Ollama)
        await new Promise((r) => setTimeout(r, 900));

        const aiMsg: Message = {
            id: Date.now() + 1,
            role: 'assistant',
            content: "I'm still learning about your workspace. Connect me to your task data and I'll give you a real answer!",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        messages = [...messages, aiMsg];
        loading = false;
        scrollToBottom();
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    }
</script>

<div class="flex flex-col h-[calc(100vh-4rem)]">
    <!-- Message list -->
    <div
        bind:this={containerEl}
        class="flex-1 overflow-y-auto px-4 py-4 pb-6 space-y-4"
    >
        {#each messages as msg (msg.id)}
            <div class="flex gap-3 {msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}">
                <!-- Avatar -->
                <div class="shrink-0 w-7 h-7 rounded-full flex items-center justify-center
                    {msg.role === 'assistant'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'}">
                    {#if msg.role === 'assistant'}
                        <BotIcon class="w-3.5 h-3.5" />
                    {:else}
                        <UserIcon class="w-3.5 h-3.5" />
                    {/if}
                </div>

                <!-- Bubble -->
                <div class="flex flex-col gap-1 max-w-[75%]
                    {msg.role === 'user' ? 'items-end' : 'items-start'}">
                    <div class="rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap
                        {msg.role === 'user'
                            ? 'bg-primary text-primary-foreground rounded-tr-sm'
                            : 'bg-muted text-foreground rounded-tl-sm'}">
                        {msg.content}
                    </div>
                    <span class="text-[11px] text-muted-foreground px-1">{msg.timestamp}</span>
                </div>
            </div>
        {/each}

        {#if loading}
            <div class="flex gap-3 flex-row">
                <div class="shrink-0 w-7 h-7 rounded-full flex items-center justify-center bg-primary text-primary-foreground">
                    <BotIcon class="w-3.5 h-3.5" />
                </div>
                <div class="bg-muted rounded-xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                    <span class="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:0ms]"></span>
                    <span class="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:150ms]"></span>
                    <span class="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:300ms]"></span>
                </div>
            </div>
        {/if}
    </div>

    <!-- Input bar -->
    <div class="shrink-0 border-t px-4 py-3 flex gap-2 items-center bg-background">
        <Input
            placeholder="Ask about tasks, tenants, or team status…"
            bind:value={input}
            onkeydown={handleKeydown}
            disabled={loading}
            class="flex-1"
        />
        <Button
            size="icon"
            onclick={sendMessage}
            disabled={!input.trim() || loading}
            class="shrink-0 cursor-pointer"
        >
            <SendIcon class="w-4 h-4" />
        </Button>
    </div>
</div>