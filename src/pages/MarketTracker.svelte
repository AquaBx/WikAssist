<script lang="ts">
    import { State } from "../libs/storage.svelte";
    import { MarketParams } from "../libs/types";
    import Form from "../components/Form.svelte";
    import Card from "../components/Card.svelte";

    async function callback(params: MarketParams) {
        await State.track_market(params);
    }

    async function delf(id:string) {
        State.data.market_filter.delete(id)
    }

</script>

<div class="flex flex-col gap-3 text-sm">
    <Form
        legend="Ajouter le tracking d'une carte"
        submit="Ajouter"
        {callback}
        ZodObject={MarketParams}
    ></Form>

    {#each State.data.market_filter.keys() as id,i}
        <Card delete={async() => {delf(id)}} title="Filter n°{i+1}" description={id}></Card>
    {/each}

    {#each State.cache.auctions as auction}
        <Card href="/marche/{auction.auction_id}" title="{auction.title} n°{auction.serial_no}" description="Finis le {auction.ends_at} | Prix à {auction.price}W">
            <ul>
                {#each auction.filters as f}
                    <li>{f}</li>
                {/each}
            </ul>
        </Card>
    {/each}
</div>
