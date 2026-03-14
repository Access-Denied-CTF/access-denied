import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        sourcemap: false,
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                about: resolve(__dirname, 'about.html'),
                account: resolve(__dirname, 'account.html'),
                login: resolve(__dirname, 'login.html'),
                signup: resolve(__dirname, 'signup.html'),
                scoreboard: resolve(__dirname, 'scoreboard.html'),
                rules: resolve(__dirname, 'rules.html'),
                phaseBriefing: resolve(__dirname, 'phases/phase-briefing.html'),
                phase1Forum: resolve(__dirname, 'phases/phase-1/index.html'),
                phase1Account: resolve(__dirname, 'phases/phase-1/account.html'),
                phase2Landing: resolve(__dirname, 'phases/phase-2/index.html'),
                phase2Portal: resolve(__dirname, 'phases/phase-2/portal.html'),
                phase3Store: resolve(__dirname, 'phases/phase-3/index.html'),
                phase3Product: resolve(__dirname, 'phases/phase-3/product.html'),
                phase3Account: resolve(__dirname, 'phases/phase-3/account.html'),
                prizeClaim: resolve(__dirname, 'phases/prize-claim.html'),
            },
        },
    },
});
