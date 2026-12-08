<script lang="ts">
    import "./app.css";
    import { State } from "./libs/storage.svelte";
    import { draggable } from "@neodrag/svelte";
    import Header from "./components/Header.svelte";
    import { slide } from "svelte/transition";
    // import Home from "./pages/Home.svelte";
    import { type Component } from "svelte";
    import Success from "./pages/Success.svelte";
    import Cards from "./pages/CardFollower.svelte";
    import MarketTracker from "./pages/MarketTracker.svelte";
    import { Tabs } from "melt/components";

    let handleEl: HTMLElement | undefined = $state();
    let pages: { [key: string]: Component } = { Success, Cards, MarketTracker };
</script>

<div
    id="wikiassist-root"
    class="fixed z-10000 top-0 left-0 w-96 {State.data.hide ? "h-9/10" : ""} rounded-xl ring-gray-900 ring shadow-lg bg-container/60 backdrop-blur-md text-default flex flex-col"
    use:draggable={{ defaultPosition: { x: 20, y: 20 }, handle: handleEl }}
>
    <Header bind:me={handleEl}></Header>

    {#if State.data.hide}
        <Tabs value="Success">
            {#snippet children(tabs)}
                <div
                    {...tabs.triggerList}
                    class="flex gap-2 border-b border-white/20 p-3 items-center"
                >
                    {#each Object.keys(pages) as id}
                        <button
                            {...tabs.getTrigger(id)}
                            class="px-3 py-1 text-sm border border-white/20 rounded-xl transition-colors cursor-pointer"
                        >
                            {id}
                        </button>
                    {/each}
                </div>

                {#each Object.entries(pages) as [id, Component]}
                    <div
                        {...tabs.getContent(id)}
                        class="flex-1 overflow-y-auto p-3"
                    >
                        <Component></Component>
                    </div>
                {/each}
            {/snippet}
        </Tabs>
    {/if}
</div>
