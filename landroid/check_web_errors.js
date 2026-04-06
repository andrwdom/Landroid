const puppeteer = require('puppeteer');

(async () => {
    try {
        console.log('Launching browser...');
        const browser = await puppeteer.launch({ headless: 'new' });
        const page = await browser.newPage();

        page.on('console', msg => {
            if (msg.type() === 'error') {
                console.log(`PAGE ERROR LOG: ${msg.text()}`);
            } else {
                console.log(`PAGE LOG: ${msg.text()}`);
            }
        });

        page.on('pageerror', error => {
            console.log(`UNCAUGHT EXCEPTION: ${error.message}`);
        });

        page.on('requestfailed', request => {
            console.log(`REQUEST FAILED: ${request.url()} - ${request.failure()?.errorText}`);
        });

        console.log('Navigating to http://localhost:8085 ...');
        await page.goto('http://localhost:8085', { waitUntil: 'networkidle2', timeout: 30000 });

        await new Promise(r => setTimeout(r, 2000));
        await browser.close();
        console.log('Done mapping errors.');
    } catch (e) {
        console.error('Script failed:', e);
    }
})();
