import { toast } from "svelte-sonner";
import { P2P } from "./p2p.svelte";
import { card_id, getMarket, me, palmares } from "./requests";
import type { Card, AuctionElement, MarketParams, QCard, Reveeled, Profile } from "./types";
import { SvelteMap, SvelteSet } from "svelte/reactivity";

export function mergeReveeled(upstream: Reveeled[], local: Reveeled[]): Reveeled[] {
    const byId = new Map<string, Reveeled>();
    for (const item of upstream) byId.set(item.id, item);
    for (const item of local) byId.set(item.id, item);
    return Array.from(byId.values());
}

function check(el: AuctionElement, filter: MarketParams) {
    if (filter.serial_no && filter.serial_no !== el.serial_no) return false

    return true
}

export class Cache {
    public headers?: {} = undefined
    public url?: URL = $state()
    public auctions = $derived.by(() => {
        const result = [];

        for (const el of State.data.auctions) {
            const filters = []
            for (const [filter_str, filter] of State.data.market_filter.entries()) {
                if (check(el, filter)) {
                    filters.push(filter_str)
                }
            }

            if (filters.length > 0) {
                result.push({ ...el, filters })
            }
        }
        if (result.length === 1) {
            toast.success('Une carte matchant vos filtres a été trouvée sur le marché')
        }
        else if (result.length > 1) {
            toast.success(`${result.length} cartes matchant vos filtres ont été trouvées sur le marché`)
        }

        return result
    })
    public users: SvelteMap<string, Profile> = new SvelteMap()
}


const STORAGE_KEYS = [
    "user_id", "username", "hide", "last_update",
    "palmares_reveeled", "palmares_complete", "palmares_mesures",
    "cards", "auctions", "card_qid", "card_id", "market_filter",
] as const;

export class StorageBase {
    public last_update: number = $state(0);

    // user profile
    public user_id: string | undefined = $state();
    public username: string | undefined = $state();

    // settings
    public market_filter: SvelteMap<string, MarketParams>;
    public card_qid: SvelteSet<string>;
    public card_id: SvelteSet<string>;
    public hide: boolean = $state(false);

    // fetched
    public palmares_reveeled: Reveeled[] = $state([]);
    public palmares_mesures: SvelteMap<string, number>;
    public palmares_complete: string[] = $state([]);
    public cards: SvelteMap<string, Card>;
    public auctions: AuctionElement[] = $state([]);

    constructor(
        { user_id, username, hide, last_update, palmares_reveeled, palmares_complete, palmares_mesures, cards, auctions, card_qid, card_id, market_filter }
        : { user_id?: string, username?: string, hide?: boolean, last_update?: number, palmares_reveeled?: Reveeled[], palmares_complete?: string[], palmares_mesures?: Record<string, number>, cards?: Record<string, Card>, auctions?: AuctionElement[], card_qid?: string[], card_id?: string[], market_filter?: Record<string, MarketParams> }
    ) {
        this.user_id = user_id;
        this.username = username;
        this.hide = hide ?? false;
        this.last_update = last_update ?? 0;
        this.palmares_reveeled = palmares_reveeled ?? [];
        this.palmares_complete = palmares_complete ?? [];
        this.auctions = auctions ?? [];

        this.palmares_mesures = new SvelteMap(Object.entries(palmares_mesures ?? {}));
        this.cards = new SvelteMap(Object.entries(cards ?? {}));
        this.market_filter = new SvelteMap(Object.entries(market_filter ?? {}));
        this.card_qid = new SvelteSet(card_qid);
        this.card_id = new SvelteSet(card_id ?? [
            // Scrooge
            "bd5e0546-7abb-40ae-bdc8-f1033691a2c2",
            "33737899-d8fe-46a5-8d11-70790199c5f1",
            "33416ad8-9566-4f36-bb00-6c7e763d7c02",
            "918e1bb9-1bc2-45a1-b477-86f08291489c",
            "990d0a04-95f1-4fb6-a734-326906d7495b",
            "42814709-d80a-4194-b0cd-5ce3f3e65f62",
            "649a3147-4092-425a-9b8b-8b962bb70e37",

            // Antoine-Denis Chaudet
            "8ec5a5c1-4470-4a01-a6bb-5396f852fa3e",
            "ac56eaee-20b7-4cfc-9f18-4da287840454",
            "83811204-4f94-4f23-ad77-4bcc105e7e9d"
        ])

        const ctx = this
        $effect.root(() => {
            for (const key of STORAGE_KEYS) {
                $effect(() => {
                    const snapshot = $state.snapshot(ctx[key]);
                    console.log("Updating", key)
                    if (snapshot instanceof Set) {
                        GM.setValue(key, snapshot.values().toArray())
                    } else if (snapshot instanceof Map) {
                        GM.setValue(key, Object.fromEntries(snapshot.entries()))
                    } else {
                        GM.setValue(key, snapshot)
                    }
                });
            }
        });
    }

    public get profile(): Profile|undefined {
        return this.username && this.user_id ? { username: this.username, id: this.user_id } : undefined
    }
}

export class State {
    static data: StorageBase;
    static cache: Cache = new Cache()

    public static async init() {
        const [user_id, username, hide, last_update, palmares_reveeled, palmares_complete, palmares_mesures, cards, auctions, card_qid, card_id, market_filter] = await Promise.all([
            GM.getValue<string>("user_id"),
            GM.getValue<string>("username"),
            GM.getValue<boolean>("hide"),
            GM.getValue<number>("last_update"),
            GM.getValue<Reveeled[]>("palmares_reveeled"),
            GM.getValue<string[]>("palmares_complete"),
            GM.getValue<Record<string, number>>("palmares_mesures"),
            GM.getValue<Record<string, Card>>("cards"),
            GM.getValue<AuctionElement[]>("auctions"),
            GM.getValue<string[]>("card_qid"),
            GM.getValue<string[]>("card_id"),
            GM.getValue<Record<string, MarketParams>>("market_filter"),
        ]);

        State.data = new StorageBase({ user_id, username, hide, last_update, palmares_reveeled, palmares_complete, palmares_mesures, cards, auctions, card_qid, card_id, market_filter })
    }


    static async switch_visibility() {
        State.data.hide = !State.data.hide;
    }

    static async track_market(params: MarketParams) {
        State.data.market_filter.set(JSON.stringify(params), params)
    }

    static async track(id: string) {
        if (id.startsWith("Q")) {
            State.data.card_qid.add(id)
            // State.cache.qcards.push(await card_qid(id))
        }
        else {
            State.data.card_id.add(id)
            State.data.cards.set(id, await card_id(id))
        }
    }
}

async function update_profile() {
    const { id, username } = await me()
    State.data.user_id = id ?? State.data.user_id
    State.data.username = username ?? State.data.username
    let profile = State.data.profile
    if (profile) {
        P2P.profile.set(profile)
    }
}

async function update_palmares() {
    const { etats, mesures, revele } = await palmares()
    let initial = State.data.palmares_reveeled
    let combined = mergeReveeled(revele, initial)
    let complete = Object.values(etats).map((el) => (el).id)

    if (Object.keys(mesures).length > 0) {
        State.data.palmares_mesures.clear()
        Object.entries(mesures).forEach(([id, mesure]) => {
            State.data.palmares_mesures.set(id, mesure)
        });;
    }

    if (complete.length > State.data.palmares_complete.length) {
        State.data.palmares_complete = complete
    }

    if (combined.length > initial.length) {
        State.data.palmares_reveeled = combined
        await P2P.reveeled.send($state.snapshot(State.data.palmares_reveeled))
    }
}

async function update_cards() {
    // ...State.data.card_qid.map(card_qid),
    const byId = await Promise.all(State.data.card_id.values().map(async (id) => ([id, await card_id(id)] as [string, Card])));
    State.data.cards.clear()
    byId.forEach(([id, card]) => {
        State.data.cards.set(id, card)
    });;
}

async function update_market() {
    State.data.auctions = await getMarket()
}

export async function update() {
    console.info("Updating")

    State.data.last_update = Date.now()

    await Promise.allSettled([
        update_profile(),
        update_palmares(),
        update_cards(),
        update_market(),
    ])

    console.info("Updated, next update in 10 minutes")
}