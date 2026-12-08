<script lang="ts">
    let { img, title, description, children, class: className } : { img?:string, title:string, description:string, children?:Function, class?: string } = $props();
</script>

<section class="rounded-xl border border-white/20 bg-black/20 p-3 flex gap-2 {className}">
    {#if img}
        <img
            src={img}
            alt={title}
            class="rounded-xl w-16 aspect-5/7 object-cover object-center"
        />
    {/if}

    <div>
        <p
            class="text-xs uppercase tracking-wide text-primary-bis font-semibold"
        >
            {title}
        </p>
        <span class="text-xs opacity-75">{description}</span>
        {@render children()}
    </div>
</section>
