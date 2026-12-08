<script lang="ts">
    import z from "zod";
    import { Select } from "melt/components";
    import { Icon } from "@steeze-ui/svelte-icon";
    import { ArrowDown, ChevronDown } from "@steeze-ui/heroicons";

    interface Props {
        callback: (t: any) => Promise<void>;
        ZodObject: z.ZodObject;
        legend: string;
        submit: string;
    }

    let { callback, ZodObject, legend, submit }: Props = $props();

    let error: string | null = $state(null);

    async function onsubmit(e: SubmitEvent) {
        e.preventDefault();

        const form = e.currentTarget as HTMLFormElement;
        const formData = new FormData(form);

        error = null;

        try {
            const params = ZodObject.parse(
                Object.fromEntries(formData.entries()),
            );
            await callback(params);

            form.reset();
        } catch (err) {
            if (err instanceof z.ZodError) {
                error = err.message;
            }
            else {
                console.error(err)
            }
        }
    }

    let schema = $derived(ZodObject.toJSONSchema());
    console.debug(schema);
</script>

<form
    {onsubmit}
    class="flex flex-col gap-4 rounded-xl border border-white/20 bg-black/20 p-3"
>
    {#if error}
        {error}
    {/if}

    <fieldset class="flex flex-col gap-4">
        <legend
            class="text-xs uppercase tracking-wide text-primary-bis font-semibold"
        >
            {legend}
        </legend>

        {#each Object.entries(schema.properties ?? {}) as [key, f]}
            {@const field = f as any}
            {@const common_style = "bg-transparent text-base px-3 py-1 outline-none focus:ring-3 rounded-xl border border-gray-500 shadow-xs"}

            {#if field.enum}
                <!-- <Select value={field.default}>
                    {#snippet children(select)}
                        <label for={select.ids.trigger}>Option</label>
                        <button {...select.trigger} class="p-3 bg-amber-800 hover:bg-amber-700 border-amber-950 rounded-xl border flex justify-between items-center">
                            {select.value ?? "Select an option"}
                            <Icon class="size-4" src={ChevronDown}></Icon>
                        </button>

                        <div {...select.content} class="p-3 bg-amber-800 border-amber-950 rounded-xl border">
                            <div class="flex flex-col">
                                {#each field.enum as option}
                                    <div {...select.getOption(option)} class="p-3 hover:bg-amber-700 rounded-xl">
                                        {option}
                                    </div>
                                {/each}
                            </div>
                        </div>
                    {/snippet}
                </Select> -->
            {:else if field.type === "array"}
                <!-- <Select multiple={true} value={field.default}>
                    {#snippet children(select)}
                        <label for={select.ids.trigger}>Option</label>
                        <button {...select.trigger} class="p-3 bg-amber-800 hover:bg-amber-700 border-amber-950 rounded-xl border flex justify-between items-center">
                            {select.value ?? "Select an option"}
                            <Icon class="size-4" src={ChevronDown}></Icon>
                        </button>

                        <div {...select.content} class="p-3 bg-amber-800 border-amber-950 rounded-xl border">
                            <div class="flex flex-col">
                                {#each field.items.enum as option}
                                    <div {...select.getOption(option)} class="p-3 rounded-xl hover:bg-amber-700">
                                        {option}
                                    </div>
                                {/each}
                            </div>
                        </div>
                    {/snippet}
                </Select> -->
            {:else if field.anyOf}
                <div class="flex flex-col">
                    <label>{key}</label>
                    <input
                    class="{common_style}"
                    name={key}
                    type="text"
                    required={(schema.required ?? []).includes(key)}
                    />
                </div>
            {:else if field.type === "number"}
                <div class="flex flex-col">
                    <label>{key}</label>
                    <input
                    class="{common_style}"
                    value={field.default}
                    name={key}
                    type="number"
                    required={(schema.required ?? []).includes(key)}
                    />
                </div>
            {:else if field.type === "string"}
                <div class="flex flex-col">
                    <label>{key}</label>
                    <input
                    class="{common_style}"
                    name={key}
                    type="text"
                    required={(schema.required ?? []).includes(key)}
                    />
                </div>
            {:else if field.type === "boolean"}
                <div class="flex flex-col">
                    <label>{key}</label>
                    <input
                    class="{common_style}"
                    value={field.default}
                    name={key}
                    type="checkbox"
                    required={(schema.required ?? []).includes(key)}
                    />
                </div>
            {/if}
        {/each}
    </fieldset>

    <button type="submit">{submit}</button>
</form>
