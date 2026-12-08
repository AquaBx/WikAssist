<script lang="ts">
    import { State } from "../libs/storage.svelte";
    import { P2P } from "../libs/p2p.svelte";

    let reveeledCount = $derived(State.data.palmares_reveeled.length);
    let completeCount = $derived(State.data.palmares_complete.length);
    let peerCount = $state<number | null>(null);

    $effect(() => {
        const updatePeers = () => {
            peerCount = P2P.room ? Object.keys(P2P.room.getPeers()).length : null;
        };

        updatePeers();
        const interval = setInterval(updatePeers, 2000);
        return () => clearInterval(interval);
    });
</script>

<div class="flex flex-col gap-3 text-sm">
    <section class="rounded-xl border border-white/20 bg-black/20 p-3 space-y-1">
        <p class="text-xs uppercase tracking-wide text-primary-bis font-semibold">
            Profil
        </p>
        {#if State.data.username}
            <p class="font-semibold">{State.data.username}</p>
            {#if State.data.user_id}
                <p class="text-xs opacity-70 truncate">ID : {State.data.user_id}</p>
            {/if}
        {:else}
            <p class="text-xs opacity-75">
                En attente de détection du compte sur wiki-go.com…
            </p>
        {/if}
    </section>

    <section class="rounded-xl border border-white/20 bg-black/20 p-3 space-y-2">
        <div class="flex items-center justify-between">
            <p class="text-xs uppercase tracking-wide text-primary-bis font-semibold">
                Succès
            </p>
            <span class="text-xs font-medium">
                {completeCount} complétés · {reveeledCount} révélés
            </span>
        </div>

        {#if reveeledCount > 0}
            <progress
                value={Math.min(completeCount, reveeledCount)}
                max={reveeledCount}
                class="w-full h-2 rounded-full overflow-hidden"
            ></progress>
        {:else}
            <p class="text-xs opacity-75">
                Ouvre ton palmarès sur wiki-go.com pour charger les succès révélés.
            </p>
        {/if}
    </section>

    <section class="rounded-xl border border-white/20 bg-black/20 p-3 flex items-center justify-between">
        <p class="text-xs uppercase tracking-wide text-primary-bis font-semibold">
            Réseau P2P
        </p>
        {#if peerCount === null}
            <span class="text-xs opacity-75">Non connecté</span>
        {:else}
            <span class="text-xs font-medium">
                {peerCount} {peerCount > 1 ? "pairs connectés" : "pair connecté"}
            </span>
        {/if}
    </section>
</div>
