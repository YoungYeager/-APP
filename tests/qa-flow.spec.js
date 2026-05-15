import { test, expect } from '@playwright/test'

test.use({
  launchOptions: {
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']
  }
})

test('听戏->点跟唱->倒计时->录音->切段->进度条更新->结果页', async ({ page, context }) => {
  test.setTimeout(60_000)
  const base = process.env.BASE_URL || 'http://localhost:5173/'

  await context.grantPermissions(['microphone'], { origin: base })

  await page.goto(base, { waitUntil: 'networkidle' })

  // 听戏：点击第一条曲目，唤起底部迷你播放器
  await page.locator('.list-item').first().click()
  const miniPlayer = page.locator('.mini-player')
  await expect(miniPlayer).toBeVisible()
  await miniPlayer.click()

  // 点击“跟唱”，跳转独立跟唱页
  await page.getByRole('button', { name: '跟唱' }).click()
  await page.waitForURL('**/sing-practice/**')

  // 跟唱页应屏蔽底部栏（但不影响后台同频伴奏引擎）
  await expect(page.locator('.bottom-nav')).toBeHidden()
  await expect(page.locator('.mini-player')).toBeHidden()

  // 开始跟唱（倒计时->录音）
  await page.getByRole('button', { name: '开始跟唱' }).click()
  await page.waitForTimeout(3500)
  await page.getByRole('button', { name: '结束跟唱' }).waitFor({ timeout: 8000 })

  // 进度条应在录音中持续变化
  const fill = page.locator('.segment-progress .fill')
  await expect(fill).toBeVisible()
  const width1 = await fill.evaluate((el) => getComputedStyle(el).width)
  await page.waitForTimeout(1200)
  const width2 = await fill.evaluate((el) => getComputedStyle(el).width)
  expect(width2).not.toBe(width1)

  // 暂停→继续：继续时必须再次倒计时 3 秒
  await page.getByRole('button', { name: '暂停', exact: true }).click()
  // 暂停后伴奏按钮应变为“播放伴奏”
  await expect(page.getByRole('button', { name: '播放伴奏' })).toBeVisible()
  await page.getByText(/倒计时\s+3\s+秒/).waitFor({ timeout: 2000 }).catch(() => {})
  await page.getByRole('button', { name: '继续' }).click()
  await page.getByText(/倒计时\s+3\s+秒/).waitFor({ timeout: 2000 })
  await page.waitForTimeout(3500)
  await page.getByRole('button', { name: '结束跟唱' }).waitFor({ timeout: 8000 })

  // 切段后进度条应刷新（宽度通常会变小/重置）
  await page.getByRole('button', { name: '下一段' }).click()
  await page.waitForTimeout(200)
  const width3 = await fill.evaluate((el) => getComputedStyle(el).width)
  expect(width3).not.toBe(width2)

  // 结束并进入结果页
  await page.getByRole('button', { name: '结束跟唱' }).click()
  await page.getByRole('button', { name: '查看结果' }).click()
  await page.waitForURL('**/sing-result/**')
})

