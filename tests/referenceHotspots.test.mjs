import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { chromium } from 'playwright';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

test(
  'reference screens map visible controls to the correct game actions',
  { skip: !existsSync(chromePath) && 'Google Chrome is not installed at the expected macOS path' },
  async () => {
    const port = await getFreePort();
    const server = startVite(port);
    let browser;

    try {
      const baseUrl = `http://127.0.0.1:${port}`;
      await waitForHttp(baseUrl);

      browser = await chromium.launch({
        headless: true,
        executablePath: chromePath
      });
      const page = await browser.newPage({
        viewport: { width: 1487, height: 1058 },
        deviceScaleFactor: 1
      });

      await page.addInitScript(() => localStorage.clear());
      await page.goto(`${baseUrl}/?reference-hotspots=${Date.now()}`, {
        waitUntil: 'domcontentloaded',
        timeout: 10000
      });

      for (const index of [0, 1, 2]) {
        await page.locator('.spot-card').nth(index).click();
      }
      await page.getByRole('button', { name: '进入夜晚歌回' }).click();

      const setup = page.locator('.setup-reference');
      await setup.waitFor({ state: 'visible', timeout: 10000 });
      await expectPixelComponentScene(page, 'setup', 24);
      assert.equal(await setup.getAttribute('data-selected-styles'), '');
      assert.equal(await setup.getAttribute('data-selected-support'), '');
      assert.equal(await page.locator('.setup-style-hotspot.selected').count(), 0);
      assert.equal(await page.locator('.setup-support-hotspot.selected').count(), 0);
      await assertHealingStartsVisuallyUnselected(page);
      assert.equal(await page.getByRole('button', { name: '开始筹备' }).isDisabled(), true);

      const dialogControls = [
        ['打开总览', '总览'],
        ['打开歌回准备', '歌回准备'],
        ['打开技能成长', '技能成长'],
        ['打开粉丝互动', '粉丝互动'],
        ['打开成就', '成就'],
        ['查看地点 海边', '海边'],
        ['查看地点 道具店', '道具店'],
        ['查看地点 留言墙', '留言墙'],
        ['查看地点 练歌房', '练歌房'],
        ['查看地点 小光Ray', '小光Ray'],
        ['查看全部日志', '今日筹备日志'],
        ['打开安排表', '今晚安排表'],
        ['打开设置', '设置'],
        ['查看曲风说明', '曲风说明'],
        ['查看支援道具说明', '支援道具说明']
      ];

      for (const [buttonName, dialogName] of dialogControls) {
        await expectDialogRoundTrip(page, buttonName, dialogName);
      }

      const crystalsBefore = Number(await setup.getAttribute('data-star-crystals'));
      const drinkCountBefore = Number(await setup.getAttribute('data-inventory-energy-drink'));
      await page.getByRole('button', { name: '打开星晶商店' }).click();
      await page.getByRole('dialog', { name: '星晶商店' }).waitFor({ state: 'visible' });
      await assertShopAssets(page);
      await page.getByRole('button', { name: '购买 活力饮料' }).click();
      assert.equal(Number(await setup.getAttribute('data-star-crystals')), crystalsBefore - 160);
      assert.equal(Number(await setup.getAttribute('data-inventory-energy-drink')), drinkCountBefore + 1);
      await page.getByRole('button', { name: '关闭' }).click();
      await page.getByRole('dialog', { name: '星晶商店' }).waitFor({ state: 'detached' });

      await page.getByRole('button', { name: '选择支援道具 活力饮料' }).click();
      assert.equal(await setup.getAttribute('data-selected-support'), 'energyDrink');
      assert.equal(await page.locator('.record-modal').count(), 0);
      await assertVisibleSelection(page, '.setup-support-hotspot.selected');

      await page.getByRole('button', { name: '选择曲风 电波' }).click();
      await page.getByRole('button', { name: '选择曲风 叙事' }).click();
      assert.equal(await setup.getAttribute('data-selected-styles'), 'denpa narrative');
      await assertVisibleSelection(page, '.setup-style-hotspot.selected');
      assert.equal(await page.getByRole('button', { name: '开始筹备' }).isEnabled(), true);

      await page.getByRole('button', { name: '打开记忆卡册' }).click();
      await page.locator('.record-modal').waitFor({ state: 'visible', timeout: 10000 });
      await assertMemoryCardsShowCompleteImages(page);
      await page.getByRole('button', { name: '关闭' }).click();
      await page.locator('.record-modal').waitFor({ state: 'detached', timeout: 10000 });

      await page.getByRole('button', { name: '开始筹备' }).click();

      const night = page.locator('.night-reference');
      await night.waitFor({ state: 'visible', timeout: 10000 });
      await expectPixelComponentScene(page, 'night', 18);
      assert.equal(await night.getAttribute('data-segment-index'), '0');
      assert.equal(await night.getAttribute('data-support-item'), 'energyDrink');
      assert.equal(await night.getAttribute('data-styles'), 'denpa narrative');
      const stored = await readStoredGame(page);
      assert.equal(stored.currentStream.supportItem, 'energyDrink');
      assert.deepEqual(stored.currentStream.styles, ['denpa', 'narrative']);
      assert.equal(stored.inventory.energyDrink, drinkCountBefore);

      await page.getByRole('button', { name: '用治愈系轻声开场' }).click();
      assert.equal(await night.getAttribute('data-segment-index'), '1');
      assert.equal(
        await page.getByRole('button', { name: '回应弹幕里的星海梗' }).count(),
        1
      );

      await page.getByRole('button', { name: '静音切换' }).click();
      let storedAfterNightMute = await readStoredGame(page);
      assert.equal(storedAfterNightMute.muted, true);

      await page.getByRole('button', { name: '重开' }).click();
      await page.locator('.day-layout').waitFor({ state: 'visible', timeout: 10000 });
      storedAfterNightMute = await readStoredGame(page);
      assert.equal(storedAfterNightMute.phase, 'day');
      assert.equal(storedAfterNightMute.day, 1);
    } finally {
      if (browser) await browser.close();
      server.kill('SIGTERM');
      await once(server, 'exit').catch(() => {});
    }
  }
);

test(
  'day HUD settings is a real settings control and does not reset progress',
  { skip: !existsSync(chromePath) && 'Google Chrome is not installed at the expected macOS path' },
  async () => {
    const port = await getFreePort();
    const server = startVite(port);
    let browser;

    try {
      const baseUrl = `http://127.0.0.1:${port}`;
      await waitForHttp(baseUrl);

      browser = await chromium.launch({
        headless: true,
        executablePath: chromePath
      });
      const page = await browser.newPage({
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1
      });

      await page.addInitScript(() => localStorage.clear());
      await page.goto(`${baseUrl}/?hud-settings=${Date.now()}`, {
        waitUntil: 'domcontentloaded',
        timeout: 10000
      });

      const hudActions = page.locator('.hud-actions');
      await hudActions.getByRole('button', { name: /唱片小屋/ }).click();
      await page.locator('.record-modal').waitFor({ state: 'visible', timeout: 10000 });
      await page.getByRole('button', { name: '关闭' }).click();
      await page.locator('.record-modal').waitFor({ state: 'detached', timeout: 10000 });

      await hudActions.getByRole('button', { name: /静音/ }).click();
      let stored = await readStoredGame(page);
      assert.equal(stored.muted, true);

      await page.locator('.spot-card').first().click();
      stored = await readStoredGame(page);
      assert.equal(stored.actionPoints, 2);
      assert.equal(stored.stats.vocal, 6);

      await page.getByRole('button', { name: /设置/ }).click();
      await page.getByRole('dialog', { name: '设置' }).waitFor({ state: 'visible' });

      stored = await readStoredGame(page);
      assert.equal(stored.actionPoints, 2);
      assert.equal(stored.stats.vocal, 6);
    } finally {
      if (browser) await browser.close();
      server.kill('SIGTERM');
      await once(server, 'exit').catch(() => {});
    }
  }
);

test(
  'final arrangement controls persist selected support, lighting, and message',
  { skip: !existsSync(chromePath) && 'Google Chrome is not installed at the expected macOS path' },
  async () => {
    const port = await getFreePort();
    const server = startVite(port);
    let browser;

    try {
      const baseUrl = `http://127.0.0.1:${port}`;
      await waitForHttp(baseUrl);

      browser = await chromium.launch({
        headless: true,
        executablePath: chromePath
      });
      const page = await browser.newPage({
        viewport: { width: 1280, height: 900 },
        deviceScaleFactor: 1
      });

      await page.addInitScript(() => {
        localStorage.setItem('raypet-starsea-week-v1', JSON.stringify({
          day: 7,
          phase: 'final',
          actionPoints: 0,
          stats: { vocal: 8, inspiration: 8, mood: 8, heat: 8 },
          dailyActions: ['wall', 'record', 'prop'],
          weekActions: ['practice', 'seaside', 'prop', 'wall', 'record', 'prop'],
          styleFamiliarity: { healing: 4, burning: 2, denpa: 1, narrative: 3, starsea: 5 },
          starCrystals: 1090,
          inventory: { starDust: 1, starBouquet: 1, energyDrink: 1, glowStick: 1 },
          supportItems: ['starDust', 'starBouquet', 'energyDrink', 'glowStick'],
          unlockedMemoryIds: [],
          lastUnlockIds: [],
          log: ['星海纪念歌回前，开始最终歌单编排。'],
          currentStream: null,
          finalArrangement: null,
          memorialEnding: null,
          shareCard: null,
          muted: false
        }));
      });

      await page.goto(`${baseUrl}/?final-arrangement=${Date.now()}`, {
        waitUntil: 'domcontentloaded',
        timeout: 10000
      });
      await page.getByRole('heading', { name: '为星海纪念歌回做最后准备' }).waitFor();
      await assertNoHorizontalOverflow(page, '.final-card');
      await assertNoHorizontalOverflow(page, '.arrangement-grid');

      await page.getByRole('button', { name: '燃系' }).click();
      await page.getByRole('button', { name: '电波' }).click();
      await page.getByRole('button', { name: '活力饮料' }).click();
      await page.getByRole('button', { name: '晨星金' }).click();
      await page.locator('select').selectOption('今天的目标：让全场一起安可。');
      await page.getByRole('button', { name: '开始星海纪念歌回' }).click();

      await page.locator('.night-reference').waitFor({ state: 'visible', timeout: 10000 });
      let stored = await readStoredGame(page);
      assert.equal(stored.currentStream.supportItem, 'energyDrink');
      assert.equal(stored.currentStream.lighting, 'sunrise');
      assert.equal(stored.currentStream.message, '今天的目标：让全场一起安可。');
      assert.deepEqual(stored.currentStream.styles, ['burning', 'denpa']);
      assert.equal(stored.inventory.energyDrink, 0);

      await page.getByRole('button', { name: '让灯光跟着副歌亮起' }).click();
      await page.getByRole('button', { name: '回应弹幕里的星海梗' }).click();
      await page.getByRole('button', { name: '把应援物留到副歌爆发' }).click();

      await page.getByRole('heading', { name: /闪耀爆发|灵感流星|星海安可|温柔潮汐|小小起航/ }).waitFor({
        timeout: 10000
      });
      stored = await readStoredGame(page);
      assert.equal(stored.phase, 'memorial');
      assert.ok(stored.shareCard.text.includes('光之海湾'));
    } finally {
      if (browser) await browser.close();
      server.kill('SIGTERM');
      await once(server, 'exit').catch(() => {});
    }
  }
);

async function expectDialogRoundTrip(page, buttonName, dialogName) {
  await page.getByRole('button', { name: buttonName }).click();
  await page.getByRole('dialog', { name: dialogName }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: '关闭' }).click();
  await page.getByRole('dialog', { name: dialogName }).waitFor({ state: 'detached' });
}

async function assertVisibleSelection(page, selector) {
  const visual = await page.locator(selector).first().evaluate((element) => {
    const style = getComputedStyle(element);
    const marker = getComputedStyle(element, '::after');
    return {
      backgroundColor: style.backgroundColor,
      boxShadow: style.boxShadow,
      outlineWidth: style.outlineWidth,
      markerContent: marker.content,
      markerBackgroundImage: marker.backgroundImage
    };
  });

  assert.notEqual(visual.boxShadow, 'none');
  assert.notEqual(visual.markerContent, 'none');
  assert.notEqual(visual.markerContent, 'normal');
  assert.match(visual.markerBackgroundImage, /selection-check\.png/);
}

async function assertHealingStartsVisuallyUnselected(page) {
  const image = page.locator('[data-slice-name="style-card-healing"]');
  await image.waitFor({ state: 'visible', timeout: 10000 });
  const visual = await image.evaluate((element) => ({
    src: element.currentSrc,
    componentName: element.dataset.componentName,
    complete: element.complete,
    naturalWidth: element.naturalWidth,
    naturalHeight: element.naturalHeight
  }));

  assert.match(visual.src, /style-card-healing-idle\.png/);
  assert.equal(visual.componentName, 'style-card-healing-idle');
  assert.equal(visual.complete, true);
  assert.ok(visual.naturalWidth > 0);
  assert.ok(visual.naturalHeight > 0);
}

async function assertShopAssets(page) {
  await page.waitForFunction(() => {
    const images = [...document.querySelectorAll('.shop-purchase-grid img')];
    return images.length === 4 && images.every((img) => img.complete && img.naturalWidth > 0);
  });

  const assets = await page.locator('.shop-purchase-grid button').evaluateAll((buttons) => (
    buttons.map((button) => {
      const img = button.querySelector('img');
      const rect = img.getBoundingClientRect();
      return {
        label: button.getAttribute('aria-label'),
        src: img.getAttribute('src'),
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        renderedHeight: Math.round(rect.height)
      };
    })
  ));

  assert.deepEqual(
    assets.map((asset) => [asset.label, asset.src.split('/').pop()]),
    [
      ['购买 应援星尘', 'item-star-light.png'],
      ['购买 星光花束', 'item-message-flower.png'],
      ['购买 活力饮料', 'item-energy-drink.png'],
      ['购买 应援光棒', 'item-glow-stick.png']
    ]
  );

  for (const asset of assets) {
    assert.ok(asset.naturalWidth > 0, `${asset.label} image should load`);
    assert.ok(asset.naturalHeight > 0, `${asset.label} image should load`);
    assert.ok(asset.renderedHeight >= 72, `${asset.label} should not be squeezed into a tiny square`);
  }
}

async function assertMemoryCardsShowCompleteImages(page) {
  await page.waitForFunction(() => {
    const images = [...document.querySelectorAll('.memory-card img')];
    return images.length > 0 && images.every((img) => img.complete && img.naturalWidth > 0);
  });

  const cards = await page.locator('.memory-card img').evaluateAll((images) => (
    images.slice(0, 6).map((img) => {
      const rect = img.getBoundingClientRect();
      const style = getComputedStyle(img);
      return {
        src: img.getAttribute('src'),
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        renderedHeight: Math.round(rect.height),
        objectFit: style.objectFit
      };
    })
  ));

  assert.ok(cards.length > 0);
  for (const card of cards) {
    assert.ok(card.src.includes('memory-'));
    assert.ok(card.naturalWidth > 0);
    assert.ok(card.naturalHeight > 0);
    assert.equal(card.objectFit, 'contain');
    assert.ok(card.renderedHeight >= 140);
  }
}

async function readStoredGame(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('raypet-starsea-week-v1')));
}

async function assertNoHorizontalOverflow(page, selector) {
  const sizes = await page.locator(selector).first().evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth
  }));
  assert.ok(
    sizes.scrollWidth <= sizes.clientWidth + 1,
    `${selector} should not overflow horizontally: ${sizes.scrollWidth} > ${sizes.clientWidth}`
  );
}

async function expectPixelComponentScene(page, sceneName, expectedSliceCount) {
  const scene = page.locator(`[data-pixel-component-scene="${sceneName}"]`);
  await scene.waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForFunction(({ sceneName: name, expected }) => {
    const root = document.querySelector(`[data-pixel-component-scene="${name}"]`);
    const slices = [...root?.querySelectorAll('.pixel-component-slice') ?? []];
    return (
      root?.dataset.pixelComponentCount === String(expected)
      && slices.length === expected
      && slices.every((img) => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0 && img.currentSrc.includes('/assets/pixel-components/'))
    );
  }, { sceneName, expected: expectedSliceCount });

  assert.equal(await scene.getAttribute('data-pixel-component-count'), String(expectedSliceCount));
  assert.equal(await scene.locator('.pixel-component-slice').count(), expectedSliceCount);
}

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
      // Vite is still starting.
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
