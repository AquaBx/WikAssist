<script lang="ts">
    import { Trash } from "@steeze-ui/heroicons";
    import { Icon } from "@steeze-ui/svelte-icon";

    type delf = () => Promise<void>;
    let {
        href,
        img,
        title,
        description,
        children,
        class: className,
        delete: del,
    }: {
        href?: string;
        img?: string;
        title: string;
        description: string;
        children?: Function;
        class?: string;
        delete?: delf;
    } = $props();
</script>

<div class="relative">
    {#if del}
        <button
            onclick={del}
            class="cursor-pointer z-10 rounded-md p-1 aspect-square border border-white/20 hover:bg-red-500 grid place-items-center absolute right-3 top-3"
        >
            <Icon src={Trash} class="size-3"></Icon>
        </button>
    {/if}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_missing_attribute -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <a
        onclick={href ? () => {window.history.pushState({}, '', href);} : undefined}
        class="{href?"cursor-pointer":""} rounded-xl border border-white/20 bg-black/20 p-3 flex gap-2 relative {className}"
    >
        {#if img}
            <img
                src={img}
                alt={title}
                class="rounded-xl w-16 aspect-5/7 object-cover object-center"
            />
        {/if}

        <div class="flex-1">
            <p
                class="text-xs uppercase tracking-wide text-primary-bis font-semibold"
            >
                {title}
            </p>
            <span class="text-xs opacity-75">{description}</span>
            {#if children}
                {@render children()}
            {/if}
        </div>
    </a>
</div>
