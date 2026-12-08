<script lang="ts">
    import "./app.css";
    import { State } from "./libs/storage.svelte";
    import { draggable } from "@neodrag/svelte";
    import Header from "./components/Header.svelte";
    import { slide } from "svelte/transition";
    // import Home from "./pages/Home.svelte";
    import { type Component } from "svelte";
    import Success from "./pages/Success.svelte";
    import Cards from "./pages/Cards.svelte";

    let handleEl: HTMLElement | undefined = $state();
    let pages: { [key: string]: Component } = { Succès: Success, Cards: Cards };
    let actual_page = $state("Home");
    let ActualComponent: Component = $derived(pages[actual_page]);
</script>

<div
    id="wikiassist-root"
    class="fixed z-10000 top-0 left-0 w-96 rounded-lg ring-gray-900 ring shadow-lg bg-container/60 backdrop-blur-md text-default flex flex-col"
    class:h-96={State.data.hide}
    class:resize={State.data.hide}
    class:overflow-hidden={State.data.hide}
    use:draggable={{ defaultPosition: { x: 20, y: 20 }, handle: handleEl }}
>
    <Header bind:me={handleEl}></Header>

    {#if State.data.hide}
        <div
            class="p-4 space-y-4 flex flex-col flex-1 overflow-hidden"
            in:slide={{ duration: 150 }}
            out:slide={{ duration: 150 }}
        >
            <nav class="flex gap-2 border-b border-white/20 pb-2">
                {#each Object.keys(pages) as label}
                    <button
                        class={[
                            "px-2.5 py-1 rounded text-sm transition-colors cursor-pointer",
                            actual_page === label
                                ? "bg-primary text-gray-900 font-semibold"
                                : "hover:bg-white/10",
                        ]}
                        onclick={() => {
                            actual_page = label;
                        }}
                    >
                        {label}
                    </button>
                {/each}
            </nav>
            <main class="flex-1 overflow-y-auto pr-1">
                <ActualComponent></ActualComponent>
            </main>
        </div>
    {/if}
</div>
