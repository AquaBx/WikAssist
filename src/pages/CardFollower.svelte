<script lang="ts">
    import Card from "../components/Card.svelte";
import Form from "../components/Form.svelte";
    import { State } from "../libs/storage.svelte";
    import { CardIdentifier } from "../libs/types";

    async function callback(el:any){
        // console.log(el)
        await State.track(el)
    }

</script>

<div class="flex flex-col gap-3 text-sm">
    <Form {callback} ZodObject={CardIdentifier} legend="Qui possède cette carte ?" submit="Traquer la carte"></Form>

    {#each State.cache.cards as card}
        <Card img={card.image} title="{card.title} n°{card.serial}" description="Possédé par {card.owner}">
            
        </Card>
{/each}
</div>
