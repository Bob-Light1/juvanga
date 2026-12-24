// Keeps one headless browser open for successive previews: node studio/keep-browser.mjs 9333
import { keepBrowser } from './browser.mjs';
const server = await keepBrowser(Number(process.argv[2] ?? 9333));
console.log(server.wsEndpoint());
