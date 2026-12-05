// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import router from '../src/router/index'
import game, { markSeenHidden } from '../src/stores/game'

async function go(path) {
  try {
    await router.push(path)
  } catch (e) {
    /* 重定向会以 NavigationFailure 返回 */
  }
  await router.isReady()
  return router.currentRoute.value.path
}

describe('第零笔的门槛不能被「全图通行」绕过', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    game.reset()
    game.state.ending = null
    game.state.shortcuts = 0
  })

  it('全图会话里直接访问 /strike-zero 仍会被拦回首页并记捷径', async () => {
    markSeenHidden()
    game.allowViaMap()
    const path = await go('/strike-zero')
    expect(path).toBe('/')
    expect(game.state.shortcuts).toBeGreaterThan(0)
  })

  it('达成灰结局后，全图会话访问第零笔才放行', async () => {
    markSeenHidden()
    game.allowViaMap()
    game.setEnding('grey')
    const path = await go('/strike-zero')
    expect(path).toBe('/strike-zero')
  })
})
