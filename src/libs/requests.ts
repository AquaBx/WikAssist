import { State } from "./storage.svelte";
import type { Reveeled } from "./types";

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

// export async function card_qid(p_qid: string) {
//     return await common_fetch("social_card_owners", { p_qid })
// }

type CardRet = { serial: number, image: string, title: string, owner: string }
type CardResp = { serial_no: number, face: { image: { url_330: string }, title: string }, owner: { username: string } }
export async function card_id(p_card_id: string): Promise<CardRet> {
    let { serial_no, face, owner } = await common_fetch<CardResp>("collection_get", { p_card_id })

    return {
        serial: serial_no,
        image: face.image.url_330,
        title: face.title,
        owner: owner.username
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