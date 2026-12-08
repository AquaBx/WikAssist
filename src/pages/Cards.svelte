<script lang="ts">
    import { State } from "../libs/storage.svelte";

    let nid: string = $state("");

    async function onsubmit(e: Event) {
        e.preventDefault();

        State.track(nid);

        nid = "";
    }
</script>

<div class="flex flex-col gap-3 text-sm">
    <section
        class="rounded border border-white/20 bg-black/20 p-3 flex items-center justify-between"
    >
        <p
            class="text-xs uppercase tracking-wide text-primary-bis font-semibold"
        >
            Qui possède cette carte ?
        </p>
        <form {onsubmit}>
            <input required bind:value={nid} type="text" />
            <button>Traquer</button>
        </form>
    </section>

    {#each State.cache.cards as card}
        <section class="rounded border border-white/20 bg-black/20 p-3 flex gap-2">
            <img
                src={card.image}
                alt={card.title}
                class="rounded-xl w-16 aspect-5/7 object-cover object-center"
            />

            <div>
                <p
                    class="text-xs uppercase tracking-wide text-primary-bis font-semibold"
                >
                    {card.title} n°{card.serial}
                </p>
                <span class="text-xs opacity-75">Possédé par {card.owner}</span>
            </div>
        </section>
    {/each}
</div>
