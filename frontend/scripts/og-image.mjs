import { execFileSync } from 'node:child_process';
import { existsSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONTEND = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(FRONTEND, 'public', 'og-image.png');
const TMP_HTML = join(FRONTEND, '.og-image-render.html');

const BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body {
        margin: 0;
        width: 1200px;
        height: 630px;
        background: #f4efe4;
        color: #221c17;
        font-family: Georgia, serif, system-ui, -apple-system, sans-serif;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 58px 66px;
        box-sizing: border-box;
        border-top: 24px solid #9b1b1e;
      }
      .tag {
        display: inline-block;
        padding: 8px 16px;
        border-radius: 4px;
        background: #9b1b1e;
        color: #fff;
        font-family: ui-monospace, monospace;
        font-size: 21px;
        font-weight: 700;
        letter-spacing: 0.04em;
      }
      h1 {
        font-size: 62px;
        line-height: 1.08;
        margin: 26px 0 18px;
      }
      p {
        font-size: 28px;
        color: #4d443b;
        margin: 0;
        max-width: 960px;
        line-height: 1.35;
      }
      .stats {
        display: flex;
        gap: 44px;
        margin-top: 28px;
        font-family: ui-monospace, monospace;
      }
      .stat strong { display: block; font-size: 36px; color: #5ed4e3; }
      .stat span { font-size: 18px; color: #9eb4c4; }
      .footer {
        display: flex;
        justify-content: space-between;
        font-family: ui-monospace, monospace;
        font-size: 21px;
        color: #4d443b;
        border-top: 2px solid #9b1b1e;
        padding-top: 22px;
      }
    </style>
  </head>
  <body>
    <div>
      <span class="tag">FREE REST API · NO KEY</span>
      <h1>India Post Rates API</h1>
      <p>India Post and Speed Post parcel and document charges, read from Gazette notifications.</p>
    </div>
    <div class="footer">
      <span>GET /v1/calculate · /v1/rates · /v1/services</span>
      <span>india-post-rates-api.vercel.app</span>
    </div>
  </body>
</html>`;

const browser = BROWSER_CANDIDATES.find((p) => existsSync(p));
if (!browser) throw new Error('No headless browser found. Set CHROME_PATH.');

writeFileSync(TMP_HTML, html, 'utf8');
try {
  execFileSync(
    browser,
    ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--window-size=1200,630', `--screenshot=${OUT}`, `file://${TMP_HTML.replace(/\\/g, '/')}`],
    { stdio: 'pipe' },
  );
  console.log(`Saved ${OUT} (${statSync(OUT).size} bytes)`);
} finally {
  if (existsSync(TMP_HTML)) unlinkSync(TMP_HTML);
}
