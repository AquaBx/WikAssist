import { joinRoom, type DataPayload, type MessageAction, type Room, type UserState } from "trystero";
import type { Profile, Reveeled } from "./types";
import { mergeReveeled, State } from "./storage.svelte";

export class P2P {

    static room: Room
    static profile: UserState<Profile|null>
    static reveeled: MessageAction<DataPayload>

    static async init() {
        P2P.room = joinRoom({ appId: 'wiki-go.com' }, 'studio-49')
        P2P.profile = P2P.room.makeUserState('profile', State.data.profile ?? null)
        P2P.reveeled = P2P.room.makeAction('reveeled')

        P2P.reveeled.onMessage((upstream, { userId, peerId, roles }) => {
            let initial = State.data.palmares_reveeled
            let combined = mergeReveeled(upstream as Reveeled[], initial)
            if (combined.length > initial.length) {
                P2P.reveeled.send(combined)
            }
            State.data.palmares_reveeled = combined
            State.data.save()
        })


        P2P.profile.onChange((profile, {peerId, self, removed}) => {
            if (profile) {
                State.cache.users[peerId] = profile
            }
        })

        P2P.room.onPeerJoin(({peerId}) => {
            State.cache.users[peerId] = {username:"", id:""}
        })

        P2P.room.onPeerLeave(({peerId}) => {
            delete State.cache.users[peerId]
        })

        await P2P.profile.set($state.snapshot(State.data.profile) ?? null)
        await P2P.reveeled.send($state.snapshot(State.data.palmares_reveeled))
    }
}