import { State } from "./storage.svelte";
import type { Card, AuctionElement, MarketParams, Reveeled } from "./types";

async function common_fetch<T>(resource: string, body: {}): Promise<T> {
    let request = await fetch(`https://kazsopturigknddhqjob.supabase.co/rest/v1/rpc/${resource}`, {
        "headers": State.cache.headers,
        "body": JSON.stringify(body),
        "method": "POST",
    });

    if (!request.ok) {
        throw Error("Response non ok")
    }

    return await request.json()
}

export async function getMarket({ sort, limit, offset, ...filters }: MarketParams): Promise<AuctionElement[]> {
    const filter = Object.keys(filters).length > 0 ? `?f=${encodeURIComponent(JSON.stringify({ ...filters }))}` : "";
    const url = `https://wiki-go.com/pub/1/market/${sort}/${limit}/${offset}${filter}`;

    const apikey = (State.cache.headers as any)["apikey"];

    const res = await fetch(url, {
        headers: { apikey }
    });

    let resp = await res.json()

    return resp.items.map(({ qid, title, auction_id }: any) => { return { qid, title, id:auction_id } as AuctionElement });
}


// export async function card_qid(p_qid: string) {

//     let owners = await common_fetch("social_card_owners", { p_qid })
//     let auctions = await common_fetch("market_article_auction", { p_qid })

//     return 
// }

type CardResp = { serial_no: number, face: { image: { url_330: string }, title: string }, owner: { username: string } }
export async function card_id(p_card_id: string): Promise<Card> {
    try {
        let { serial_no, face, owner } = await common_fetch<CardResp>("collection_get", { p_card_id })
        return {
            serial: serial_no,
            image: face.image.url_330,
            title: face.title,
            owner: owner.username
        }
    } catch (error) {
        return {
            serial: 0,
            image: "",
            title: p_card_id,
            owner: "Carte en vente / non trouvée"
        }
    }
}

type Profile = { username: string, id: string }
export async function me(): Promise<Profile> {
    let { username, id } = await common_fetch<Profile>("identity_me", {})
    return { username, id }
}

type PalmaresCommon = { etats: { [k: number]: { id: string } }, mesures: { [k: string]: number } }
type PalmaresRet = PalmaresCommon & { revele: Reveeled[] }
type PalmaresResp = PalmaresCommon & { revele: { [key: string]: Reveeled } }
export async function palmares(): Promise<PalmaresRet> {
    let { etats, mesures, revele } = await common_fetch<PalmaresResp>("palmares_verifier", {})

    let nrevele = Object.keys(revele).map((pid) => {
        return {
            ...revele[pid],
            id: pid,
        };
    });

    return { etats, mesures, revele: nrevele }
}