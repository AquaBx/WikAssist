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

mount(App, {
    target: ((): HTMLDivElement => {
        const div = document.createElement('div');
        document.body.appendChild(div);
        return div;
    })(),
});

(async function () {
    await headersReady;
    await State.data.init()
    await P2P.init()

    await update()
    setInterval(update, 10 * 60 * 1000)
})()