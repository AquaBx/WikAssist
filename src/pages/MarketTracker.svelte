<script lang="ts">
    import { State } from "../libs/storage.svelte";
    import { MarketParams, type AuctionElement } from "../libs/types";
    import Form from "../components/Form.svelte";
    import Card from "../components/Card.svelte";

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

    {#each State.cache.auctions as auction}
        <Card href="https://wiki-go.com/marche/{auction.auction_id}" title="{auction.title} n°{auction.serial_no}" description="Finis le {auction.ends_at} | Prix à {auction.price}W">
            <ul>
                {#each auction.filters as f}
                    <li>{f}</li>
                {/each}
            </ul>
        </Card>
    {/each}
</div>
