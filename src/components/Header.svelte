<script lang="ts">
    import { Icon } from "@steeze-ui/svelte-icon";
    import { State } from "../libs/storage.svelte.js";
    import { ArrowsPointingIn, ArrowsPointingOut } from "@steeze-ui/heroicons";
    import { P2P } from "../libs/p2p.svelte.js";
    import { Tooltip } from "melt/components";

    let { me = $bindable() } = $props();
</script>

<div
    bind:this={me}
    class="cursor-move flex items-center justify-between p-4 gap-4"
>
    <h1 class="flex gap-4 items-center">
        {process.env.NAME}
        {process.env.VERSION}
        <Tooltip>
            {#snippet children(tooltip)}
                <button class="rounded-xl border border-white/20 bg-black/20 px-2 py-1 flex gap-2 items-center" {...tooltip.trigger}>
                    <span class="{P2P.room ? "bg-green-500 ring-green-500/30" : "bg-red-500 ring-red-500/30" } inline-block size-3 rounded-full  ring-2 animate-pulse"></span>
                    {Object.keys(State.cache.users).length}
                </button>
                <div {...tooltip.content}>
                <div {...tooltip.arrow}></div>
                    {#each Object.entries(State.cache.users) as [id,peer]}
                        <p>{id} {JSON.stringify(peer)}</p>
                    {/each}
                </div>
            {/snippet}
        </Tooltip>
    </h1>

    <button
        aria-label={State.data.hide ? "Réduire" : "Ouvrir"}
        aria-expanded={State.data.hide}
        class="p-2 rounded-xl text-default hover:bg-gray-200 hover:text-gray-900 cursor-pointer"
        onclick={State.switch_visibility}
    >
        <Icon
            src={State.data.hide ? ArrowsPointingIn : ArrowsPointingOut}
            theme="solid"
            class="size-6"
        />
    </button>
</div>
