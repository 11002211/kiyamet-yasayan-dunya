// Standalone static build smoke test for GitHub-hosted Chrome, independent of Pages.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 800, height: 360 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  const ready = () => page.waitForFunction(() => Number(document.getElementById('rate').textContent) > 0)
  await page.tap("#new");await page.tap("#skip")
  await ready()
  await page.tap('#fps')
  assert.match(await page.innerText('#stats'), /^WebGL[\s\S]*p99/)
  const initial = await page.locator('#game').evaluate((c) => c.width)
  await page.tap('#fps')
  await page.tap('#gun')
  await page.waitForFunction(()=>document.getElementById('ammo').textContent==='5/6')
  await page.waitForFunction(()=>document.getElementById('energy').offsetWidth>0)
  await page.waitForTimeout(540)
  await page.tap('#reload')
  await page.waitForFunction(()=>document.getElementById('ammo').textContent==='6/5')
  await page.tap('#bag')
  await page.selectOption('#route','3')
  await page.tap('#save')
  assert.equal(await page.innerText('#save'),'Kaydedildi')
  await page.reload()
  await page.tap('#continue')
  await ready()
  assert.equal(await page.innerText('#ammo'),'6/5')
  assert.match(await page.innerText('#task'),/Acil servis/)
  await page.tap('#settings')
  await page.selectOption("#set-quality","0")
  await page.tap('#apply')
  await ready()
  assert.ok((await page.locator('#game').evaluate((c) => c.width)) < initial)
  const cdp = await page.context().newCDPSession(page)
  async function contact(selector, id, offset = 0) {
    const b = await page.locator(selector).boundingBox()
    return { x: b.x + b.width / 2 + offset, y: b.y + b.height / 2, id }
  }
  const stick = await contact('#pad', 1, 32),
    run = await contact('#run', 2)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [stick] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [stick, run] })
  await page.waitForSelector('#run.held')
  assert.notEqual(await page.locator('#knob').evaluate((k) => k.style.transform), '')
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForSelector('#run.held', { state: 'detached' })
  await page.setViewportSize({ width: 360, height: 800 })
  await ready()
  const ext = await page.evaluateHandle(() => {
    const c = document.getElementById('game')
    return (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context')
  })
  await ext.evaluate((e) => e.loseContext())
  await page.waitForSelector('#retry')
  await ext.evaluate((e) => e.restoreContext())
  await page.waitForSelector('#error', { state: 'hidden' })
  await ready()
  assert.deepEqual(errors, [])
  console.log('WebGL, resize, low quality, multitouch and context restore OK')
} finally {
  await browser.close()
}
