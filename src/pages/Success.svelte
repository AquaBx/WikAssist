<script lang="ts">
    import { State } from "../libs/storage.svelte";
    import type { SuccessElement } from "../libs/types";

    let todoList: SuccessElement[] = State.data.palmares_reveeled.map((el) => {
        return {
            ...el,
            complete: State.data.palmares_complete.includes(el.id),
        };
    });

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
    {#each todoList.toSorted(toSorted) as item, index}
        <label
            for="check-{index}"
            class="text-xs border-white border border-l-4 p-2 flex flex-col gap-1"
            class:opacity-50={item.complete}
        >
            <p class="font-bold">{item.name}</p>
            <p class="">{item.cond}</p>

            {#if item.n && item.m && !item.complete}
                {@const completion = State.data.palmares_mesures[item.m]}
                <span class="flex w-full gap-4">
                    <progress
                        value={completion}
                        max={item.n}
                        class="bg-container border rounded-2xl flex-1"
                    >
                    </progress>
                    <span>
                        {completion} / {item.n}
                    </span>
                </span>
            {/if}
        </label>
    {/each}
</div>
