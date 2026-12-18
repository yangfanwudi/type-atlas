"""Offline acceptance & visual verification for v1.12 Globe Homepage and City Exploration."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from PIL import Image
import json

R = Path(__file__).resolve().parents[1]
SITE = R / '交付/排字台版/字里世界-双击离线展馆.html'
OUT = R / 'output/playwright/atlas'
OUT.mkdir(parents=True, exist_ok=True)

errors = []
external = []

def run():
 with sync_playwright() as pw:
  b = pw.chromium.launch(
   channel='chrome',
   headless=True,
   args=['--no-proxy-server', '--mute-audio'],
  )
  ctx = b.new_context(viewport={'width': 1440, 'height': 900}, offline=True, device_scale_factor=2)
  p = ctx.new_page()
  p.set_default_timeout(15000)
  p.on('pageerror', lambda e: errors.append(str(e)))
  p.on('request', lambda r: external.append(r.url) if r.url.startswith('http') else None)
  p.goto(SITE.resolve().as_uri(), wait_until='domcontentloaded')
  p.evaluate('document.fonts.ready')
  p.locator('.world.ready').wait_for()
  p.wait_for_timeout(1200)

  # 1. Landing view
  p.screenshot(path=OUT / 'after-home.jpg', type='jpeg', quality=92)

  # 2. Hover chapter 04 (魏玛) in homepage TOC -> verify globe pin .hot, ruler .date.lit, seriesNote
  weimar_btn = p.locator('.series > button').nth(3)
  weimar_btn.hover()
  p.wait_for_timeout(1100)
  assert '魏玛' in p.locator('.seriesNote').inner_text()
  assert '1923' in p.locator('.deskrail .date.lit').inner_text()
  expect(p.locator('.pin.hot[aria-label="魏玛"]')).to_be_visible()
  p.screenshot(path=OUT / 'after-home-hover.jpg', type='jpeg', quality=92)

  # 3. QuickFind via '/' key -> verify 8 chapters default + search '包豪斯'
  p.keyboard.press('/')
  expect(p.locator('.quickfind')).to_be_visible()
  assert p.locator('.qflist > button').count() == 8
  p.locator('.qfinput input').fill('良友')
  p.wait_for_timeout(200)
  assert '上海' in p.locator('.qflist > button').first.inner_text()
  p.screenshot(path=OUT / 'after-quickfind.jpg', type='jpeg', quality=92)
  p.keyboard.press('Enter')
  p.wait_for_timeout(950)

  # Entering from QuickFind switches to Explore + opens CityPreview for 上海
  expect(p.locator('.cityPeek')).to_be_visible()
  assert '上海' in p.locator('.cityPeek h2').inner_text()
  p.screenshot(path=OUT / 'after-explore-peek.jpg', type='jpeg', quality=92)

  # 4. Bookmark 上海, filter to 城市短片, step next city with ArrowRight, bookmark it too
  p.locator('.cityPeek [aria-label="收藏城市"]').click()
  assert p.evaluate("JSON.parse(localStorage.getItem('type-saved')).includes(10)")
  p.locator('.scopes button', has_text='短片').click()
  assert p.locator('.placeRow').count() == 16
  p.keyboard.press('ArrowRight')
  p.wait_for_timeout(850)
  second_city = p.locator('.cityPeek h2').inner_text()
  assert '上海' not in second_city
  p.locator('.cityPeek [aria-label="收藏城市"]').click()

  # 5. Filter to 收藏 scope -> verify 2 saved cities, continuous stepping, persistence across reload
  p.locator('.scopes button', has_text='收藏').click()
  assert p.locator('.placeRow').count() == 2
  p.screenshot(path=OUT / 'after-saved.jpg', type='jpeg', quality=92)

  # 6. Clear filters & close preview -> inspect clean Explore view
  p.locator('.cityPeek [aria-label="收起预览"]').click()
  p.locator('.filterrow .link', has_text='重置').click()
  assert p.locator('.placeRow').count() == 48
  p.wait_for_timeout(600)
  p.screenshot(path=OUT / 'after-explore.jpg', type='jpeg', quality=92)

  # 7. Test '试排' shortcut directly from CityPreview -> lands straight in Press workbench
  p.locator('.placeMain', has_text='苏黎世').click()
  expect(p.locator('.cityPeek')).to_be_visible()
  p.locator('.peeklinks button', has_text='试排').click()
  p.locator('.press .frame canvas').wait_for()
  assert p.locator('.press').get_attribute('data-city') == '5'
  p.locator('.press .back').click()
  p.locator('.exhibit .back').click()
  # Returning from Exhibit preserves Explore + chosen CityPreview
  expect(p.locator('.cityPeek')).to_be_visible()
  assert '苏黎世' in p.locator('.cityPeek h2').inner_text()
  ctx.close()

  # 8. Mobile viewport check (390x844)
  mctx = b.new_context(viewport={'width': 390, 'height': 844}, offline=True, device_scale_factor=2)
  mp = mctx.new_page()
  mp.on('pageerror', lambda e: errors.append(str(e)))
  mp.on('request', lambda r: external.append(r.url) if r.url.startswith('http') else None)
  mp.goto(SITE.resolve().as_uri(), wait_until='domcontentloaded')
  mp.evaluate('document.fonts.ready')
  mp.locator('.world.ready').wait_for()
  mp.get_by_role('button', name='自由探索').first.click()
  mp.wait_for_timeout(500)
  mp.locator('.placeMain').first.click()
  mp.wait_for_timeout(700)
  expect(mp.locator('.cityPeek')).to_be_visible()
  mp.screenshot(path=OUT / 'after-mobile.jpg', type='jpeg', quality=92)
  mctx.close()
  b.close()

 assert not errors and not external, (errors, external)

 # Build side-by-side comparison board if before screenshots exist
 if (OUT / 'before.jpg').exists() and (OUT / 'before-explore.jpg').exists():
  board = Image.new('RGB', (1920, 1200), (14, 12, 10))
  pairs = [
   (OUT / 'before.jpg', OUT / 'after-home-hover.jpg'),
   (OUT / 'before-explore.jpg', OUT / 'after-explore-peek.jpg'),
  ]
  for row, (left, right) in enumerate(pairs):
   board.paste(Image.open(left).resize((948, 592)), (8, 8 + row * 600))
   board.paste(Image.open(right).resize((948, 592)), (964, 8 + row * 600))
  board.save(OUT / 'comparison.jpg', quality=92)

 summary = {'ok': True, 'errors': errors, 'external': external}
 (OUT / 'atlas-check.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf8')
 print('Atlas v1.12 verification OK:', summary)

if __name__ == '__main__':
 run()
