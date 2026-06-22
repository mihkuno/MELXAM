<script lang="ts">
    import { tick, onMount } from 'svelte';
    import { Button } from "$lib/components/ui/button/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import SendIcon from '@lucide/svelte/icons/send';
    import BotIcon from '@lucide/svelte/icons/bot';
    import UserIcon from '@lucide/svelte/icons/user';

    let { data } = $props();

    type Message = {
        id: string | number;
        role: 'user' | 'assistant';
        content: string;
        created_at?: string;
    };

    let input = $state('');
    let loading = $state(false);

    let messages = $state<Message[]>(data.messages || []);

    // Sync messages when data changes (e.g. after role switch triggers invalidateAll)
    $effect(() => {
        messages = data.messages || [];
        scrollToBottom(false);
    });

    let containerEl: HTMLDivElement;

    async function scrollToBottom(smooth = true) {
        await tick();
        containerEl?.scrollTo({
            top: containerEl.scrollHeight,
            behavior: smooth ? 'smooth' : 'instant',
        });
    }

    let mounted = $state(false);
    onMount(() => {
        mounted = true;
        scrollToBottom(false);
    });

    function formatTime(isoString?: string) {
        if (!mounted) return '';
        if (!isoString) return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    async function sendMessage() {
        const text = input.trim();
        if (!text || loading) return;

        const userMsg: Message = {
            id: Date.now(),
            role: 'user',
            content: text,
            created_at: new Date().toISOString(),
        };

        messages = [...messages, userMsg];
        input = '';
        loading = true;
        scrollToBottom();

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            
            if (res.ok) {
                const aiMsg = await res.json();
                messages = [...messages, aiMsg];
            } else {
                console.error('Failed to get chat response');
                messages = [...messages, {
                    id: Date.now(), role: 'assistant', content: 'An error occurred. Please try again.', created_at: new Date().toISOString()
                }];
            }
        } catch (e) {
            console.error(e);
            messages = [...messages, {
                id: Date.now(), role: 'assistant', content: 'Network error. Please ensure the server is running.', created_at: new Date().toISOString()
            }];
        } finally {
            loading = false;
            scrollToBottom();
        }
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
                    <span class="text-[11px] text-muted-foreground px-1">{formatTime(msg.created_at)}</span>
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