import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',

    fullyParallel: false,

    reporter: 'list',

    use: {
        baseURL: 'http://127.0.0.1:5173',
        browserName: 'chromium',
        headless: true,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure'
    },

    webServer: [
        {
            command: 'npm.cmd start',
            cwd: '../backend',
            url: 'http://localhost:5000/api/experiences',
            reuseExistingServer: true,
            timeout: 120000
        },
        {
            command: 'npm.cmd run dev -- --host 127.0.0.1',
            url: 'http://127.0.0.1:5173',
            reuseExistingServer: true,
            timeout: 120000
        }
    ]
});