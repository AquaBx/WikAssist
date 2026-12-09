<script lang="ts">
    import z from "zod";
    import Card from "../components/Card.svelte";
    import Form from "../components/Form.svelte";
    import { State } from "../libs/storage.svelte";
    import { CardIdentifier } from "../libs/types";

    async function callback({id}:CardIdentifier){
        await State.track(id)
    }

    let id = $derived.by(() =>{
        var rx = /\/collection\/([a-z0-9-]+)/;
        var arr = rx.exec(State.cache.url?.pathname ?? "");
        if ( arr && arr[1] ) {
            return arr[1]
        }
        return undefined
    })

    async function delf(id:string) {
        delete State.data.cards[id]
        State.data.card_id.delete(id)
        await State.data.save()
    }
    
</script>

<div class="flex flex-col gap-3 text-sm">
    {#if id}
        <Form callback={(e) => callback({id})} ZodObject={z.object()} legend="Qui possède cette carte ?" submit="Traquer la carte sur la page actuelle"></Form>
    {:else}
        <Form {callback} ZodObject={CardIdentifier} legend="Qui possède cette carte ?" submit="Traquer la carte"></Form>
    {/if}
    {#each Object.entries(State.data.cards) as [id,card]}
        <Card href="/collection/{id}" delete={() => delf(id)} img={card.image} title="{card.title} n°{card.serial}" description="Possédé par {card.owner}">
            <div class="text-xs">
                <p>Shiny : {card.shiny}</p>
                <p>Tier : {card.tier}</p>
                <p>Lang : {card.lang}</p>
            </div>
        </Card>
    {/each}
</div>
