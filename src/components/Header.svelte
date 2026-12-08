<script lang="ts">
    import { Icon } from "@steeze-ui/svelte-icon";
    import { State } from "../libs/storage.svelte.js";
    import { ArrowsPointingIn, ArrowsPointingOut } from "@steeze-ui/heroicons";

    let { me = $bindable() } = $props();
</script>

<div
    bind:this={me}
    class="cursor-move flex items-center justify-between p-4 border-b border-b-gray-900 gap-4"
>
    <h1>
        {process.env.NAME}
        {process.env.VERSION}
    </h1>
    <button
        aria-label={State.data.hide ? "Réduire" : "Ouvrir"}
        aria-expanded={State.data.hide}
        class="p-2 rounded-lg text-default hover:bg-gray-200 hover:text-gray-900 cursor-pointer"
        onclick={State.switch_visibility}
    >
        <Icon
            src={State.data.hide ? ArrowsPointingIn : ArrowsPointingOut}
            theme="solid"
            class="size-6"
        />
    </button>
</div>
