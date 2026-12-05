const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const BASE = 'http://localhost:4310';
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const shots = path.resolve(__dirname, '../.shots');
fs.mkdirSync(shots, { recursive: true });

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({
    viewport: { width: 430, height: 932 },
    deviceScaleFactor: 1,
    locale: 'zh-CN',
    permissions: [],
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('CONSOLE ' + m.text());
  });
  page.on('response', (r) => {
    if (r.status() === 404) errors.push('404 ' + r.url());
  });
  await page.addInitScript(() => {
    window.SpeechRecognition = undefined;
    window.webkitSpeechRecognition = undefined;
  });

  const shot = async (name) => page.screenshot({ path: path.join(shots, `e2e-${name}.png`) });
  const step = (s) => console.log('STEP ' + s);

  step('home');
  await page.goto(BASE + '/home');
  await page.waitForTimeout(1200);
  await shot('home');
  console.log('HOME title:', await page.locator('h1, h2').first().textContent().catch(() => ''));

  step('chat');
  await page.goto(BASE + '/chat/lisa');
  await page.waitForTimeout(1200);
  await shot('chat-open');
  await page.getByRole('button', { name: '点击说话' }).click();
  await page.waitForTimeout(4500);
  const aiBubbles = await page.locator('span:has-text("Tell me")').count();
  const bodyText = await page.locator('body').innerText();
  console.log('CHAT has user text:', bodyText.includes('very like') || bodyText.includes('go to Beijing'));
  console.log('CHAT has correction:', bodyText.includes('表达优化') || bodyText.includes('这句'));
  console.log('CHAT quota:', /今日剩余\s*\d+\s*轮/.test(bodyText));
  const reveal = page.getByText('点击查看文字');
  if (await reveal.count()) {
    await reveal.first().click();
    await page.waitForTimeout(300);
    console.log('CHAT reveal ok:', !(await page.getByText('点击查看文字').count()));
  }
  await page.getByRole('button', { name: '打字', exact: true }).click();
  await page.getByPlaceholder('用英文输入你想说的…').fill('I very like this movie because it is interesting.');
  await page.getByPlaceholder('用英文输入你想说的…').press('Enter');
  await page.waitForTimeout(2500);
  const body2 = await page.locator('body').innerText();
  console.log('CHAT typed turn ok:', body2.includes('I very like this movie'));
  await shot('chat-after');

  step('end session');
  await page.getByRole('button', { name: '结束本次练习' }).click();
  await page.waitForTimeout(400);
  const confirmVisible = await page.getByText('结束本次练习？').isVisible().catch(() => false);
  console.log('CONFIRM visible:', confirmVisible);
  await page.getByText('结束并看报告').click();
  await page.waitForTimeout(1500);
  console.log('REPORT url:', page.url());
  const reportText = await page.locator('body').innerText();
  console.log('REPORT ok:', reportText.includes('练习报告') && reportText.includes('能力维度'));
  await shot('report');

  step('words');
  await page.goto(BASE + '/words/ielts-core');
  await page.waitForTimeout(1000);
  for (let i = 0; i < 10; i += 1) {
    const btn = page.getByRole('button', { name: '认识', exact: true });
    if (!(await btn.count())) break;
    await btn.click();
    await page.waitForTimeout(220);
  }
  await page.waitForTimeout(500);
  const quizText = await page.locator('body').innerText();
  console.log('QUIZ started:', quizText.includes('选择正确的中文释义'));
  for (let i = 0; i < 5; i += 1) {
    const opt = page.locator('button.min-h-\\[48px\\]').first();
    if (await opt.count()) {
      await opt.click();
      await page.waitForTimeout(250);
    }
    const next = page.getByRole('button', { name: /下一题|查看本组结果/ });
    if (await next.count()) {
      await next.click();
      await page.waitForTimeout(350);
    }
  }
  await page.waitForTimeout(600);
  const doneText = await page.locator('body').innerText();
  console.log('WORDS done:', doneText.includes('本组完成'));
  await shot('words-done');

  step('paywall');
  await page.goto(BASE + '/paywall?placement=me_card');
  await page.waitForTimeout(800);
  await page.getByText(/立即开通 · ¥/).click();
  await page.waitForTimeout(1800);
  console.log('PAYMENT url:', page.url());
  const stored = await page.evaluate(() => localStorage.getItem('saymore-store-v1'));
  console.log('PRO persisted:', stored ? JSON.parse(stored).state.isPro : 'none');
  await shot('after-pay');

  step('onboarding');
  await page.goto(BASE + '/onboarding');
  await page.waitForTimeout(600);
  await page.getByRole('button', { name: /下一步/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /下一步/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /开始说英语/ }).click();
  await page.waitForTimeout(900);
  console.log('ONBOARD url:', page.url());

  step('overflow');
  const routes = ['/home', '/discover', '/roles', '/courses', '/scenes', '/tools', '/me', '/me/stats', '/me/favorites', '/me/settings', '/me/edit', '/paywall', '/words', '/words/ielts-core', '/onboarding', '/role/lisa', '/course/ielts-grammar', '/tool/essay-correct', '/chat/lisa'];
  const overflows = [];
  for (const r of routes) {
    await page.goto(BASE + r);
    await page.waitForTimeout(350);
    const m = await page.evaluate(() => ({ iw: window.innerWidth, sw: document.documentElement.scrollWidth }));
    if (m.sw > m.iw + 1) overflows.push(`${r} ${m.sw}>${m.iw}`);
  }
  console.log('OVERFLOW:', overflows.length ? overflows : 'none');

  console.log('CONSOLE ERRORS:', errors.length ? errors : 'none');
  await browser.close();
})().catch((e) => {
  console.error('E2E FAILED', e);
  process.exit(1);
});
