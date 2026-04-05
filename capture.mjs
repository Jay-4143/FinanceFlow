import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ 
    viewport: { width: 1440, height: 900 },
    colorScheme: 'light'
  });

  const urls = [
    { name: 'dashboard', url: 'http://localhost:5174/' },
    { name: 'transactions', url: 'http://localhost:5174/transactions' },
    { name: 'insights', url: 'http://localhost:5174/insights' },
    { name: 'docs', url: 'http://localhost:5174/docs' },
  ];

  for (const { name, url } of urls) {
    console.log(`Capturing ${name}...`);
    await page.goto(url, { waitUntil: 'networkidle' });
    // Wait for animations to finish
    await page.waitForTimeout(2000);
    await page.screenshot({ path: `public/screenshots/${name}.png`, fullPage: true });
  }

  // Also capture one dark mode
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
  // Click dark mode toggle if needed, or if it respects prefers-color-scheme setting it should be set
  await page.waitForTimeout(1000);
  await page.click('.theme-toggle');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'public/screenshots/dashboard-dark.png', fullPage: true });

  await browser.close();
  console.log('Screenshots captured inside public/screenshots/');
})();
