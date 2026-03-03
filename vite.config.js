import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                about: resolve(__dirname, 'about.html'),
                account: resolve(__dirname, 'account.html'),
                forgotPassword: resolve(__dirname, 'forgot-password.html'),
                login: resolve(__dirname, 'login.html'),
                signup: resolve(__dirname, 'signup.html'),
                verify: resolve(__dirname, 'verify.html'),
            },
        },
    },
});
