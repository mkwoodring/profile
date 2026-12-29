import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const profile = JSON.parse(readFileSync(new URL('../content/profile.json', import.meta.url), 'utf8'));

test.describe('content matches content/profile.json', () => {
  test('identity, roles, skills, education, certification', async ({ page }) => {
    await page.goto('/');
    const flat = (s) => s.replace(/\s+/g, ' ').toLowerCase();
    const text = flat(await page.locator('main').innerText());

    expect(text).toContain(flat(profile.name));
    expect(text).toContain(flat(profile.headline));
    expect(text).toContain(flat(profile.organization));
    expect(text).toContain(flat(profile.tagline));
    for (const paragraph of profile.summary) expect(text).toContain(flat(paragraph));

    for (const job of profile.experience) {
      expect(text).toContain(flat(job.title));
      for (const tool of job.tools) expect(text).toContain(flat(tool));
    }
    for (const group of profile.skills) {
      expect(text).toContain(flat(group.group));
      for (const item of group.items) expect(text).toContain(flat(item));
    }
    for (const school of profile.education) {
      expect(text).toContain(flat(school.degree));
      expect(text).toContain(flat(school.school));
    }
    for (const cert of profile.certifications) expect(text).toContain(flat(cert.name));
    for (const line of profile.principles) expect(text).toContain(flat(line));
  });

  test('no dates appear on the page', async ({ page }) => {
    await page.goto('/');
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/\b(19|20)\d{2}\b/);
    expect(text).not.toMatch(/\b(january|february|march|april|june|july|august|september|october|november|december)\b/i);
  });

  test('no contact section while contact is empty', async ({ page }) => {
    expect(profile.contact).toEqual([]);
    await page.goto('/');
    await expect(page.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
  });
});

test('makes no third-party requests', async ({ page }) => {
  const external = [];
  page.on('request', (req) => {
    if (!req.url().startsWith('http://localhost:4173')) external.push(req.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(external).toEqual([]);
});

test('document structure and accessibility basics', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('main')).toHaveCount(1);
  await expect(page.locator('nav[aria-label]')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
});

test('no horizontal overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('layout shift stays minimal', async ({ page }) => {
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  expect(await page.evaluate(() => window.__cls)).toBeLessThan(0.05);
});

test.describe('themes', () => {
  const channel = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [hi, lo] = [channel(a), channel(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  for (const theme of ['light', 'dark']) {
    test(`${theme}: text tokens meet AA on the background`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
      await page.goto('/');
      const tokens = await page.evaluate(() => {
        const css = getComputedStyle(document.documentElement);
        const hex = (name) => css.getPropertyValue(name).trim();
        return Object.fromEntries(['--bg', '--ink', '--a1', '--a2', '--a3', '--muted'].map((n) => [n, hex(n)]));
      });
      for (const name of ['--ink', '--a1', '--a2', '--a3', '--muted']) {
        expect(ratio(tokens[name], tokens['--bg']), `${theme} ${name}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test('follows the system preference with no stored choice', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('toggle switches theme and remembers it across reloads', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('stored theme is applied before first paint', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('theme', 'light'));
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/', { waitUntil: 'commit' });
    await page.waitForFunction(() => document.documentElement.dataset.theme);
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light');
  });
});

test.describe('motion', () => {
  test('boot plays once per session and can be skipped', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-boot', '');
    await page.keyboard.press('Space');
    await expect(page.locator('html')).not.toHaveAttribute('data-boot', '');
    await page.reload();
    await expect(page.locator('html')).not.toHaveAttribute('data-boot', '');
  });

  test('boot ends by itself', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveAttribute('data-boot', '', { timeout: 4000 });
    await expect(page.locator('h1')).toBeVisible();
  });

  test('reduced motion skips the boot and all animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveAttribute('data-boot', '');
    const running = await page.evaluate(() =>
      document.getAnimations().filter((a) => a.playState === 'running' && !(a.effect?.target?.classList?.contains('dot'))).length);
    expect(running).toBe(0);
    await expect(page.locator('.stages a').first()).toHaveCSS('transition-duration', '0s');
  });

  test('content is readable without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('#experience .role').first()).toBeVisible();
    await context.close();
  });
});

test('print hides chrome and keeps content', async ({ page }) => {
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.rail')).toBeHidden();
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('#skills')).toBeVisible();
});

test.describe('illustrations', () => {
  test('are all hidden from assistive tech', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main svg:not([aria-hidden="true"])')).toHaveCount(0);
  });

  for (const width of [320, 1280, 1440]) {
    test(`hero scene never overlaps the headline at ${width}px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const art = await page.locator('.hero-art').boundingBox();
      const copy = await page.locator('.hero-copy').boundingBox();
      expect(art.x >= copy.x + copy.width || art.y >= copy.y + copy.height).toBe(true);
    });
  }
});

test.describe('flight path', () => {
  const scrollThrough = (page, fraction) => page.evaluate((f) => {
    const el = document.querySelector('.flight');
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (el.offsetHeight - innerHeight) * f, behavior: 'instant' });
  }, fraction);

  for (const [width, height] of [[1024, 700], [1440, 900]]) {
    test(`flies sideways and the end stops fit at ${width}x${height}`, async ({ page }) => {
      await page.addInitScript(() => sessionStorage.setItem('booted', '1'));
      await page.setViewportSize({ width, height });
      await page.goto('/');
      for (const [fraction, stop] of [[0, page.locator('.stop').first()], [1, page.locator('.stop').last()]]) {
        await scrollThrough(page, fraction);
        await expect(stop).toBeInViewport({ ratio: 0.99 });
      }
      const tallest = await page.locator('.stop').evaluateAll((els) => Math.max(...els.map((e) => e.getBoundingClientRect().bottom)));
      expect(tallest).toBeLessThanOrEqual(height);
    });
  }

  for (const [name, setup] of [
    ['on a phone', (page) => page.setViewportSize({ width: 390, height: 800 })],
    ['with reduced motion', (page) => page.emulateMedia({ reducedMotion: 'reduce' })],
  ]) {
    test(`stacks vertically ${name}`, async ({ page }) => {
      await setup(page);
      await page.goto('/');
      const tops = await page.locator('.stop').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
      expect(tops).toEqual([...tops].sort((a, b) => a - b));
      expect(new Set(tops).size).toBe(tops.length);
    });
  }

  test('prints newest role first', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });
    const tops = await page.locator('.stop').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
    expect(tops).toEqual([...tops].sort((a, b) => b - a));
  });
});
