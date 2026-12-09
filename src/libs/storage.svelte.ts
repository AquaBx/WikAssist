import { P2P } from "./p2p.svelte";
import { card_id, getMarket, me, palmares } from "./requests";
import type { Card, AuctionElement, MarketParams, QCard, Reveeled, Profile } from "./types";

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
    public auctions = $derived.by(() =>{
        const result = [];

        for (const el of State.data.auctions) {
            const filters = []
            for (const [filter_str,filter] of Object.entries(State.data.market_filter)) {
                if (check(el, filter)) {
                    filters.push(filter_str)
                }
            }

            if (filters.length > 0) {
                result.push({ ...el, filters })
            }
        }

        return result
    })
    public users : {[key:string]:Profile} = $state({})
}

export class StorageBase {
    public last_update: number = $state(0)

    // user profile
    public user_id: string | undefined = $state();
    public username: string | undefined = $state();

    // settings
    public market_filter: { [key: string]: MarketParams } = $state({})
    public card_qid: Set<string> = $state(new Set())
    public card_id: Set<string> = $state(new Set())
    public hide: boolean = $state(false)

    // fetched
    public palmares_reveeled: Reveeled[] = $state([])
    public palmares_mesures: { [key: string]: number } = $state({})
    public palmares_complete: string[] = $state([])
    public cards: { [key: string]: Card } = $state({})
    public auctions: AuctionElement[] = $state([])

    public async init() {
        this.user_id = await GM.getValue("user_id")
        this.username = await GM.getValue("username")
        this.hide = await GM.getValue("hide") ?? true
        this.last_update = await GM.getValue("last_update") ?? 0
        this.palmares_reveeled = await GM.getValue("palmares_reveeled") ?? []
        this.palmares_complete = await GM.getValue("palmares_complete") ?? []
        this.palmares_mesures = await GM.getValue("palmares_mesures") ?? {}
        this.cards = await GM.getValue("cards") ?? {}
        this.auctions = await GM.getValue("auctions") ?? []
        this.card_qid = new Set(await GM.getValue("card_qid") ?? [])
        this.card_id = new Set(await GM.getValue("card_id") ?? [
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
        this.market_filter = await GM.getValue("market_filter") ?? {}
    }

    public get profile(): Profile|undefined {
        return this.username && this.user_id ? { username: this.username, id: this.user_id } : undefined
    }

    public async save() {
        await Promise.all([
            GM.setValue("user_id", this.user_id),
            GM.setValue("username", this.username),
            GM.setValue("palmares_reveeled", $state.snapshot(this.palmares_reveeled)),
            GM.setValue("palmares_complete", $state.snapshot(this.palmares_complete)),
            GM.setValue("palmares_mesures", $state.snapshot(this.palmares_mesures)),
            GM.setValue("card_qid", $state.snapshot(this.card_qid).values().toArray()),
            GM.setValue("card_id", $state.snapshot(this.card_id).values().toArray()),
            GM.setValue("market_filter", $state.snapshot(this.market_filter)),
            GM.setValue("cards", $state.snapshot(this.cards)),
            GM.setValue("auctions", $state.snapshot(this.auctions)),
            GM.setValue("hide", this.hide),
            GM.setValue("last_update", this.last_update)
        ])
    }
}

export class State {
    static data: StorageBase = new StorageBase();
    static cache: Cache = new Cache()

    static switch_visibility() {
        State.data.hide = !State.data.hide;
        State.data.save()
    }

    static async track_market(params: MarketParams) {
        State.data.market_filter[JSON.stringify(params)] = params
        await State.data.save()
    }

    static async track(id: string) {
        if (id.startsWith("Q")) {
            State.data.card_qid.add(id)
            // State.cache.qcards.push(await card_qid(id))
        }
        else {
            State.data.card_id.add(id)
            State.data.cards[id] = await card_id(id)
        }
        await State.data.save()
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
        State.data.palmares_mesures = mesures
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
    const byId = await Promise.all(State.data.card_id.values().map(async (id) => [id, await card_id(id)]));
    State.data.cards = Object.fromEntries(byId);
}

async function update_market() {
    State.data.auctions = await getMarket()
}

export async function update() {
    console.info("Updating")

    State.data.last_update = Date.now()
    State.data.save()

    await Promise.allSettled([
        update_profile(),
        update_palmares(),
        update_cards(),
        update_market(),
    ])
    await State.data.save()

    console.info("Updated, next update in 10 minutes")
}