<script lang="ts">
    import Card from "../components/Card.svelte";
    import { State } from "../libs/storage.svelte";
    import type { SuccessElement } from "../libs/types";

    let todoList: SuccessElement[] = $derived(State.data.palmares_reveeled.map((el) => {
        return {
            ...el,
            complete: State.data.palmares_complete.includes(el.id),
        };
    }));

    const finished = $derived(todoList.reduce((p,el) =>  {return el.complete ? p+1 : p},0))

    function toSorted(el1: SuccessElement, el2: SuccessElement): number {
        if (el1.complete === el2.complete) {
            return 0;
        } else if (el1.complete) {
            return 1;
        } else if (el2.complete) {
            return -1;
        } else {
            return -1;
        }
    }
</script>

<div class="flex flex-col gap-2 h-full">
    <Card title="Progression" description="">
        <span class="flex w-full gap-4">
            <progress
                value={finished}
                max={todoList.length}
                class="bg-container border rounded-xl flex-1"
            >
            </progress>
            <span>
                {finished} / {todoList.length}
            </span>
        </span>
    </Card>
    {#each todoList.toSorted(toSorted) as item}
        <Card title={item.name} description={item.cond} class={item.complete ? "opacity-50" : ""}>
            {#if item.n && item.m && !item.complete}
                {@const completion = State.data.palmares_mesures.get(item.m)}
                <span class="flex w-full gap-4">
                    <progress
                        value={completion}
                        max={item.n}
                        class="bg-container border rounded-xl flex-1"
                    >
                    </progress>
                    <span>
                        {completion} / {item.n}
                    </span>
                </span>
            {/if}
        </Card>
    {/each}
</div>
