<script lang="ts">
    import { State } from "../libs/storage.svelte";
    import { MarketParams } from "../libs/types";
    import Form from "../components/Form.svelte";

    async function callback(params: MarketParams) {
        // console.log(el)
        await State.track_market(params);
    }
</script>

<div class="flex flex-col gap-3 text-sm">
    <Form
        legend="Ajouter le tracking d'une carte"
        submit="Ajouter"
        {callback}
        ZodObject={MarketParams}
    ></Form>

    {#each State.cache.auctions as auctions,i}
        <section
            class="rounded-xl border border-white/20 bg-black/20 p-3 flex flex-col gap-2"
        >
            <p
                class="text-xs uppercase tracking-wide text-primary-bis font-semibold"
            >
                {i}
            </p>
            <ul>
                {#each auctions as auction}
                    <li>

                        <a href="https://wiki-go.com/marche/{auction.id}" class="text-xs opacity-75">
                            {auction.qid} {auction.title}
                        </a>
                    </li>
                {/each}
            </ul>
        </section>
    {/each}
</div>
