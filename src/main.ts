import App from './App.svelte';
import { mount } from 'svelte';
import { unsafeWindow } from 'vite-plugin-monkey/dist/client';
import { State, update } from './libs/storage.svelte';
import { P2P } from './libs/p2p.svelte';

const targetWindow = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window) as Window & typeof globalThis;

let resolveHeaders!: () => void;
const headersReady = new Promise<void>((res, rej) => (resolveHeaders = res));

const originalFetch = targetWindow.fetch;
targetWindow.fetch = async function (url, init) {
    const response = await originalFetch.apply(this, [url, init]);

    let nurl = new URL(response.url)

    if (nurl.pathname.startsWith("/rest/v1/rpc") && init && init.headers) {
        let headers = init.headers as Headers
        let keys = headers.keys().toArray()
        if (keys.includes("apikey") && keys.includes("authorization")) {
            State.cache.headers = Object.fromEntries(headers.entries())
            resolveHeaders()
        }
    }

    return response;
};



(async function () {
    console.trace("Waiting for headers")
    await headersReady;
    console.trace("State initilisation")
    await State.init()
    State.cache.url = new URL(window.location.href);
    console.trace("P2P initialisation")
    await P2P.init()
    console.trace("Mounting app")

    mount(App, {
        target: ((): HTMLDivElement => {
            const div = document.createElement('div');
            document.body.appendChild(div);
            return div;
        })(),
    });

    let max_interval = 10 * 60 * 1000
    let elapsed = Date.now() - State.data.last_update
    let timeout =  elapsed > max_interval ? 0 : max_interval - elapsed
    console.trace(`Next update in ${timeout}`)
    setTimeout(async() => {
        await update()
        setInterval(update, max_interval)
    },timeout)
})()

window.addEventListener('urlchange', ({url}) => {
    State.cache.url = new URL(url)
});