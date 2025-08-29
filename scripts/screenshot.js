const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');

async function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

async function getClipForSelector(page, selector, padding = 12) {
  const rect = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  }, selector);
  if (!rect) throw new Error(`Selector not found: ${selector}`);
  return {
    x: Math.max(0, Math.floor(rect.x - padding)),
    y: Math.max(0, Math.floor(rect.y - padding)),
    width: Math.ceil(rect.width + padding * 2),
    height: Math.ceil(rect.height + padding * 2),
  };
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const htmlPath = path.join(root, 'BezierShow.html');
  const url = 'file://' + htmlPath;
  const outDir = path.join(root, 'images');
  await ensureDir(outDir);

  const browser = await puppeteer.launch({ headless: 'new', defaultViewport: { width: 1400, height: 900, deviceScaleFactor: 2 } });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'load' });

  // 隐藏说明文字区域，避免影响截图定位
  await page.addStyleTag({ content: `
    .controls { display: none !important; }
    .description { display: none !important; }
    .svg-container { box-shadow: none !important; padding: 0 !important; }
  `});

  // 确保更新函数存在
  await page.waitForSelector('#stage');

  const panels = [
    { id: 'gLinear', name: 'linear' },
    { id: 'gQuad', name: 'quadratic' },
    { id: 'gCubicChain', name: 'cubic_chain' },
    { id: 'gCubic', name: 'cubic' },
    { id: 'gQuartic', name: 'quartic' },
    { id: 'gQuintic', name: 'quintic' },
  ];

  const tValues = [0, 0.5, 1];

  for (const t of tValues) {
    // 调用页面上的 update 函数
    await page.evaluate((tt) => {
      const slider = document.getElementById('tRange');
      if (slider) slider.value = String(tt);
      if (typeof window.update === 'function') window.update(tt);
    }, t);
    await new Promise(r => setTimeout(r, 150));

    for (const p of panels) {
      const clip = await getClipForSelector(page, `#${p.id}`);
      const file = path.join(outDir, `${p.name}_t${String(t).replace('.', '')}.png`);
      await page.screenshot({ path: file, clip, type: 'png' });
      console.log('Saved', file);
    }
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


