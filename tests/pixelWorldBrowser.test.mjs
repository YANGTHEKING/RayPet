import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { chromium } from 'playwright';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

test(
  'pixel world mounts in Chrome with the WebGL renderer',
  { skip: !existsSync(chromePath) && 'Google Chrome is not installed at the expected macOS path' },
  async () => {
    const port = await getFreePort();
    const server = startVite(port);

    try {
      const baseUrl = `http://127.0.0.1:${port}`;
      await waitForHttp(baseUrl);

      const browser = await chromium.launch({
        headless: true,
        executablePath: chromePath
      });
      const page = await browser.newPage({
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1
      });
      const consoleMessages = [];

      page.on('console', (message) => {
        consoleMessages.push(`${message.type()}: ${message.text()}`);
      });
      page.on('pageerror', (error) => {
        consoleMessages.push(`pageerror: ${error.message}`);
      });

      await page.addInitScript(() => localStorage.clear());
      await page.goto(`${baseUrl}/?browser-test=${Date.now()}`, {
        waitUntil: 'domcontentloaded',
        timeout: 10000
      });
      await page.waitForSelector('.pixel-world-canvas', {
        state: 'attached',
        timeout: 10000
      });
      await page.waitForTimeout(1600);

      const mounted = await page.evaluate(() => {
        const canvas = document.querySelector('.pixel-world-canvas');
        const dayScene = document.querySelector('[data-pixel-component-scene="day"]');
        const componentImages = [...dayScene?.querySelectorAll('.pixel-component-slice') ?? []];
        const rect = canvas?.getBoundingClientRect();
        return {
          appClass: document.querySelector('.app')?.className,
          canvasWidth: canvas?.width,
          canvasHeight: canvas?.height,
          renderer: canvas?.dataset.renderer,
          rendererInfo: window.__RAYPET_PIXEL_RENDERER__,
          renderedWidth: rect?.width,
          renderedHeight: rect?.height,
          dayComponentCount: dayScene?.dataset.pixelComponentCount,
          dayLoadedComponents: componentImages.filter((image) => (
            image.complete
            && image.naturalWidth > 0
            && image.currentSrc.includes('/assets/pixel-components/day/')
          )).length
        };
      });

      await browser.close();

      const rendererErrors = consoleMessages.filter((line) => (
        line.includes('Unable to mount WebGL pixel world')
        || line.includes('Unable to compile WebGL shader')
        || line.includes('Unable to link WebGL program')
      ));

      assert.equal(mounted.appClass, 'app phase-day');
      assert.equal(mounted.canvasWidth, 1000);
      assert.equal(mounted.canvasHeight, 910);
      assert.equal(mounted.renderer, 'webgl');
      assert.equal(mounted.rendererInfo?.name, 'webgl');
      assert.equal(mounted.rendererInfo?.width, 1000);
      assert.equal(mounted.rendererInfo?.height, 910);
      assert.ok(mounted.renderedWidth > 200);
      assert.ok(mounted.renderedHeight > 200);
      assert.equal(mounted.dayComponentCount, '14');
      assert.equal(mounted.dayLoadedComponents, 14);
      assert.deepEqual(rendererErrors, []);
    } finally {
      server.kill('SIGTERM');
      await once(server, 'exit').catch(() => {});
    }
  }
);

function startVite(port) {
  const viteBin = new URL('../node_modules/vite/bin/vite.js', import.meta.url);
  return spawn(process.execPath, [
    viteBin.pathname,
    '--host',
    '127.0.0.1',
    '--port',
    String(port),
    '--strictPort'
  ], {
    cwd: new URL('..', import.meta.url).pathname,
    stdio: ['ignore', 'ignore', 'ignore']
  });
}

async function waitForHttp(url) {
  const deadline = Date.now() + 10000;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Keep polling until Vite finishes binding the selected port.
    }

    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  throw new Error(`Timed out waiting for ${url}`);
}

async function getFreePort() {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  const port = address.port;
  server.close();
  await once(server, 'close');
  return port;
}
