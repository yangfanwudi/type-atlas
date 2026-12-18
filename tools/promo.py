"""Deterministic 60-second (1800 frames @ 30fps, 1920x1080) real-UI product promo generator.

Captures live interactions on the upgraded v1.12 offline museum (交付/排字台版/字里世界-双击离线展馆.html)
using Playwright's deterministic clock + hardware WebGL2, pairs with 10 natural-speed studio
Chinese voiceover takes (48 kHz mono AAC), writes companion SRT subtitles, and verifies A/V sync.
"""
from pathlib import Path
from fractions import Fraction
import io, json, math, time, wave
import av
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / '交付/排字台版/字里世界-双击离线展馆.html'
SENT_DIR = ROOT / '交付/配音成片/字里世界_sentences'
SHORT_VOICE_DIR = ROOT / '交付/精修版/城市配音/旁白'

PROMO_DIR = ROOT / '交付/宣传片'
PROMO_DIR.mkdir(parents=True, exist_ok=True)
PROOF_DIR = ROOT / 'output/playwright/promo'
PROOF_DIR.mkdir(parents=True, exist_ok=True)

OUT_MP4 = PROMO_DIR / '字里世界-一分钟产品宣传片.mp4'
OUT_SRT = PROMO_DIR / '字里世界-一分钟产品宣传片.srt'
OUT_WAV = PROMO_DIR / '字里世界-宣传片净旁白.wav'

SR = 48000
FPS = 30
DURATION_SEC = 60
TOTAL_FRAMES = DURATION_SEC * FPS
W, H = 1920, 1080
SCALE = 1.25  # 2400x1350 retina capture for lossless up-to-1.25x Screen-Studio zooms


def read_wav(path: Path) -> np.ndarray:
 with wave.open(str(path), 'rb') as w:
  assert (w.getframerate(), w.getsampwidth(), w.getnchannels()) == (SR, 2, 1), path
  return np.frombuffer(w.readframes(w.getnframes()), '<i2').copy()


def peaks_1khz(pcm_norm: np.ndarray) -> np.ndarray:
 v = pcm_norm[: len(pcm_norm) // 1920 * 1920].reshape(-1, 1920).astype(float)
 f = np.abs(np.fft.rfft(v, axis=1)) ** 2
 return np.where((f[:, 40] > 0.94 * np.sum(f, axis=1)) & (np.max(np.abs(v), axis=1) > 0.03))[0]


def take_main(num: int) -> np.ndarray:
 d = read_wav(SENT_DIR / f'{num:03d}.wav')[72000:].copy()
 d[:96] = np.round(d[:96] * np.linspace(0.0, 1.0, 96)).astype('<i2')
 d[-144:] = np.round(d[-144:] * np.linspace(1.0, 0.0, 144)).astype('<i2')
 return d


def take_short(fname: str, t0: float, t1: float) -> np.ndarray:
 d = read_wav(SHORT_VOICE_DIR / fname)[int(t0 * SR) : int(t1 * SR)].copy()
 d[:144] = np.round(d[:144] * np.linspace(0.0, 1.0, 144)).astype('<i2')
 d[-192:] = np.round(d[-192:] * np.linspace(1.0, 0.0, 192)).astype('<i2')
 return d


def fmt_srt(sec: float) -> str:
 ms = int(round(sec * 1000))
 h, rem = divmod(ms, 3600000)
 m, rem = divmod(rem, 60000)
 s, ms = divmod(rem, 1000)
 return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def build_voiceover():
 raw_cues = [
  (0.75, take_main(1), '看一张海报时，你的目光先落在哪里？'),
  (5.00, take_main(2), '沿着地球上的八个坐标，一起寻找答案。'),
  (10.00, take_main(3), '敦煌的藏经洞里，曾藏着一卷印于公元八百六十八年的《金刚经》。'),
  (16.70, take_short('02-上海.wav', 0.00, 4.56), '1926 年，《良友》把胡蝶的肖像印上了创刊号。'),
  (22.25, take_short('02-上海.wav', 5.98, 9.66), '人物吸引路人的目光，刊名则留在熟悉的位置。'),
  (27.45, take_main(17), '如果把文字也当作形状，标题就能沿着斜线生长。'),
  (33.30, take_main(21), '这里用十二列网格试一试。先让标题靠左，再给时间和地点各留一栏。'),
  (40.35, take_main(22), '现在撤掉辅助线。虽然看不见网格，你依然能找到下一行。'),
  (46.90, take_main(35), '一张版面，藏着一条为目光设计的路线。'),
  (51.35, take_main(36), '现在轮到你了。选一座城市，亲手排一次。'),
 ]
 master = np.zeros(DURATION_SEC * SR, dtype='<i2')
 subs = []
 srt_blocks = []
 prev_end = 0.0
 for idx, (start_s, seg, text) in enumerate(raw_cues, 1):
  a = int(round(start_s * SR))
  b = a + len(seg)
  end_s = b / SR
  assert start_s - prev_end >= 0.70, f'Cue {idx} overlaps or too close'
  assert b < len(master)
  master[a:b] = seg
  sub_end = round(end_s + 0.32, 3)
  subs.append((start_s, sub_end, text))
  srt_blocks.append(f'{idx}\n{fmt_srt(start_s)} --> {fmt_srt(sub_end)}\n{text}\n')
  prev_end = end_s

 assert len(peaks_1khz(master / 32768.0)) == 0, 'Detected residual 1 kHz leader tone'
 with wave.open(str(OUT_WAV), 'wb') as w:
  w.setparams((1, 2, SR, 0, 'NONE', 'raw'))
  w.writeframes(master.tobytes())
 OUT_SRT.write_text('\n'.join(srt_blocks), encoding='utf-8')
 return master, subs


ACTS = [
 (0.0, 9.6, '01 / 06', '地球首页 · 章节目录与年表联动'),
 (9.6, 16.4, '02 / 06', '自由探索 · 馆藏预览与书签收藏'),
 (16.4, 27.0, '03 / 06', '快速查找 · 城市配音短片实机连播'),
 (27.0, 33.0, '04 / 06', '筛选连览 · 八间主题印刷工坊'),
 (33.0, 46.5, '05 / 06', '排字台 · 十二列瑞士网格试排'),
 (46.5, 60.0, '06 / 06', '字里世界 · 四十八城设计史展馆'),
]


def smoothstep(u: float) -> float:
 u = max(0.0, min(1.0, u))
 return u * u * (3.0 - 2.0 * u)


def smootherstep(u: float) -> float:
 u = max(0.0, min(1.0, u))
 return u * u * u * (u * (u * 6.0 - 15.0) + 10.0)


FAKE_AUDIO_INIT = """
(() => {
 class FakeAudio extends EventTarget {
  constructor() {
   super();
   this.preload = 'metadata';
   this.volume = 1;
   this.readyState = 4;
   this._paused = true;
   this._pos = 0;
   this._started = 0;
   this._src = '';
   this.onloadedmetadata = null;
   window.__fakeAudios = window.__fakeAudios || [];
   window.__fakeAudios.push(this);
  }
  get src() { return this._src; }
  set src(v) {
   this._src = v;
   setTimeout(() => { if (this.onloadedmetadata) this.onloadedmetadata(); }, 0);
  }
  get paused() { return this._paused; }
  get currentTime() {
   if (this._paused) return this._pos;
   return this._pos + (performance.now() - this._started) / 1000;
  }
  set currentTime(v) {
   this._pos = Number(v) || 0;
   this._started = performance.now();
  }
  play() {
   if (this._paused) {
    this._started = performance.now();
    this._paused = false;
    this.dispatchEvent(new Event('play'));
   }
   return Promise.resolve();
  }
  pause() {
   if (!this._paused) {
    this._pos = this.currentTime;
    this._paused = true;
    this.dispatchEvent(new Event('pause'));
   }
  }
 }
 window.Audio = FakeAudio;
})();
"""

CURSOR_INIT = """
window.__installPromoCursor = () => {
 if (document.getElementById('promo-cursor-host')) return;
 const host = document.createElement('div');
 host.id = 'promo-cursor-host';
 host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999;overflow:hidden';
 host.innerHTML = `
  <div id="promo-colophon" style="position:absolute;left:50%;bottom:112px;transform:translate3d(-50%,8px,0);opacity:0;padding:14px 34px;background:rgba(16,13,10,0.92);border:1px solid rgba(238,183,117,0.42);border-top:2px solid #eeb775;backdrop-filter:blur(12px);box-shadow:0 18px 48px rgba(0,0,0,0.75);text-align:center;white-space:nowrap">
   <div style="font:600 24px/1.3 'Cormorant Garamond','Noto Serif SC Variable',serif;letter-spacing:0.14em;color:#fff6e6">TYPE ATLAS <span style="color:#eeb775;margin:0 8px">·</span> <span style="font-family:'Noto Serif SC Variable',serif;letter-spacing:0.12em">字里世界</span></div>
   <div style="margin-top:5px;font:450 14px/1.4 'Noto Sans SC Variable',sans-serif;letter-spacing:0.08em;color:#dec39d">48 座城市设计档案　·　24 部中文配音主片与短片　·　192 套交互排字试排</div>
  </div>
  <div id="promo-ripple" style="position:absolute;left:0;top:0;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;border:2px solid #f4be78;background:rgba(244,190,120,0.18);opacity:0;transform:translate3d(-100px,-100px,0) scale(0.3)"></div>
  <div id="promo-cursor" style="position:absolute;left:0;top:0;transform:translate3d(960px,560px,0);filter:drop-shadow(0 3px 8px rgba(0,0,0,0.72))">
   <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M4.2 2.8L21.6 11.1L13.5 13.7L10.6 21.8L4.2 2.8Z" fill="#FFF6E6" stroke="#18130E" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="4.4" cy="3.0" r="2.1" fill="#EEB775"/>
   </svg>
  </div>`;
 document.body.appendChild(host);
};
window.__updatePromoCursor = (x, y, rippleAge, endAlpha) => {
 window.__installPromoCursor();
 const cur = document.getElementById('promo-cursor');
 const rip = document.getElementById('promo-ripple');
 const col = document.getElementById('promo-colophon');
 if (cur) cur.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
 if (col) {
  col.style.opacity = endAlpha.toFixed(3);
  col.style.transform = `translate3d(-50%,${((1 - endAlpha) * 8).toFixed(1)}px,0)`;
 }
 if (rip) {
  if (rippleAge >= 0 && rippleAge <= 1) {
   const s = 0.35 + rippleAge * 1.35;
   const op = (1 - rippleAge) * 0.92;
   rip.style.opacity = op.toFixed(3);
   rip.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
  } else {
   rip.style.opacity = '0';
  }
 }
};
"""


class PromoDirector:
 def __init__(self, page, subs, video_stream, container):
  self.p = page
  self.subs = subs
  self.vs = video_stream
  self.out = container
  self.frame = 0
  self.cx = 960.0
  self.cy = 560.0
  self.last_click_frame = -999
  self.cam_zoom = 1.0
  self.cam_fx = 960.0
  self.cam_fy = 540.0
  self.cam_start = (1.0, 960.0, 540.0)
  self.cam_target = (1.0, 960.0, 540.0)
  self.cam_f0 = 0
  self.cam_f1 = 1
  self.show_cursor = True
  self.stills = []

  font_sans = Path('C:/Windows/Fonts/msyh.ttc')
  font_bold = Path('C:/Windows/Fonts/msyhbd.ttc')
  font_serif = Path('C:/Windows/Fonts/simsun.ttc')
  self.f_sub = ImageFont.truetype(str(font_sans), 27)
  self.f_tag_num = ImageFont.truetype(str(font_bold), 15)
  self.f_tag_txt = ImageFont.truetype(str(font_sans), 16)
  self.f_end_h1 = ImageFont.truetype(str(font_serif), 28)
  self.f_end_sub = ImageFont.truetype(str(font_sans), 18)

 def aim_camera(self, zoom: float, fx: float = 960.0, fy: float = 540.0, frames: int = 28):
  self.cam_start = (self.cam_zoom, self.cam_fx, self.cam_fy)
  self.cam_target = (max(1.0, min(1.24, zoom)), fx, fy)
  self.cam_f0 = self.frame
  self.cam_f1 = max(self.frame + 1, self.frame + frames)

 def _step_camera(self):
  if self.frame >= self.cam_f1:
   self.cam_zoom, self.cam_fx, self.cam_fy = self.cam_target
  else:
   u = smoothstep((self.frame - self.cam_f0) / (self.cam_f1 - self.cam_f0))
   z0, x0, y0 = self.cam_start
   z1, x1, y1 = self.cam_target
   self.cam_zoom = z0 + (z1 - z0) * u
   self.cam_fx = x0 + (x1 - x0) * u
   self.cam_fy = y0 + (y1 - y0) * u

 def _compose_hud(self, img: Image.Image):
  t = self.frame / FPS
  draw = ImageDraw.Draw(img, 'RGBA')

  # 1. Bottom warm-amber progress hairline (Lemo-Opuscar ruler motif)
  prog_w = int(round((self.frame + 1) / TOTAL_FRAMES * W))
  draw.rectangle([0, H - 3, W, H], fill=(22, 18, 14, 210))
  draw.rectangle([0, H - 3, prog_w, H], fill=(238, 183, 117, 235))

  # 2. Subtle top-left act indicator during act opening (first 3.2s of each act)
  for a0, a1, code, label in ACTS:
   if a0 <= t < a1:
    local_t = t - a0
    if local_t < 3.4:
     alpha = smoothstep(local_t / 0.35) * (1.0 - smoothstep((local_t - 2.8) / 0.6))
     if alpha > 0.03:
      a = int(round(alpha * 228))
      ba = int(round(alpha * 110))
      box_text = f'{code}   {label}'
      tb = draw.textbbox((0, 0), box_text, font=self.f_tag_txt)
      bw = (tb[2] - tb[0]) + 30
      bh = 34
      x0, y0 = 36, 92
      draw.rectangle([x0, y0, x0 + bw, y0 + bh], fill=(16, 13, 10, int(a * 0.9)), outline=(238, 183, 117, ba), width=1)
      draw.rectangle([x0, y0, x0 + 3, y0 + bh], fill=(238, 183, 117, a))
      draw.text((x0 + 15, y0 + 6), box_text, font=self.f_tag_txt, fill=(246, 237, 221, a))
    break

  # 3. House-style Chinese subtitle bar
  for s0, s1, text in self.subs:
   if s0 - 0.08 <= t <= s1 + 0.12:
    fade_in = smoothstep((t - (s0 - 0.08)) / 0.16)
    fade_out = 1.0 - smoothstep((t - (s1 - 0.12)) / 0.24)
    alpha = min(fade_in, fade_out)
    if alpha > 0.02:
     tb = draw.textbbox((0, 0), text, font=self.f_sub)
     tw, th = tb[2] - tb[0], tb[3] - tb[1]
     pad_x, pad_y = 28, 13
     bx0 = (W - tw) // 2 - pad_x
     bx1 = (W + tw) // 2 + pad_x
     by1 = H - 38
     by0 = by1 - th - pad_y * 2
     bg_a = int(round(alpha * 226))
     bd_a = int(round(alpha * 82))
     tx_a = int(round(alpha * 252))
     draw.rectangle([bx0, by0, bx1, by1], fill=(12, 11, 13, bg_a), outline=(238, 183, 117, bd_a), width=1)
     draw.text(((W - tw) // 2 - tb[0], by0 + pad_y - tb[1]), text, font=self.f_sub, fill=(250, 245, 236, tx_a))
    break

  # 4. Gentle opening fade-in (first 16 frames) & closing fade-out (last 16 frames)
  if self.frame < 16:
   dark = 1.0 - smoothstep(self.frame / 16.0)
   draw.rectangle([0, 0, W, H], fill=(9, 8, 7, int(round(dark * 255))))
  elif self.frame >= TOTAL_FRAMES - 16:
   dark = smoothstep((self.frame - (TOTAL_FRAMES - 16)) / 15.0)
   draw.rectangle([0, 0, W, H], fill=(9, 8, 7, int(round(dark * 245))))

 def capture_one(self):
  assert self.frame < TOTAL_FRAMES, f'Exceeded {TOTAL_FRAMES} frames!'
  self._step_camera()
  dt_ms = 34 if (self.frame % 3 == 2) else 33
  age = (self.frame - self.last_click_frame) / 14.0 if (0 <= self.frame - self.last_click_frame <= 14) else -1.0
  t = self.frame / FPS
  end_alpha = smoothstep((t - 56.25) / 0.55) if t >= 56.25 else 0.0
  cx_draw = self.cx if self.show_cursor else -120.0
  cy_draw = self.cy if self.show_cursor else -120.0
  self.p.evaluate('([x,y,a,ea])=>window.__updatePromoCursor(x,y,a,ea)', [cx_draw, cy_draw, age, end_alpha])
  self.p.clock.run_for(dt_ms)

  raw = self.p.screenshot(type='jpeg', quality=95)
  shot = Image.open(io.BytesIO(raw)).convert('RGB')
  sw, sh = shot.size  # 2400 x 1350

  if self.cam_zoom <= 1.001:
   frame_img = shot.resize((W, H), Image.Resampling.BILINEAR)
  else:
   cw = sw / self.cam_zoom
   ch = sh / self.cam_zoom
   cx_phys = self.cam_fx * SCALE
   cy_phys = self.cam_fy * SCALE
   left = max(0.0, min(sw - cw, cx_phys - cw * 0.5))
   top = max(0.0, min(sh - ch, cy_phys - ch * 0.5))
   frame_img = shot.crop((int(round(left)), int(round(top)), int(round(left + cw)), int(round(top + ch)))).resize(
    (W, H), Image.Resampling.BILINEAR
   )

  self._compose_hud(frame_img)

  # Save 12 evenly spaced storyboard proof stills
  if self.frame in (24, 170, 395, 550, 700, 880, 955, 1130, 1280, 1465, 1620, 1750):
   still_path = PROOF_DIR / f'shot_{self.frame:04d}.jpg'
   frame_img.save(still_path, quality=92)
   self.stills.append(still_path)

  arr = np.asarray(frame_img, dtype=np.uint8)
  vf = av.VideoFrame.from_ndarray(arr, format='rgb24')
  yuv = vf.reformat(format='yuv420p', dst_color_range='MPEG')
  yuv.pts = self.frame
  yuv.time_base = Fraction(1, FPS)
  yuv.pict_type = 0
  for pkt in self.vs.encode(yuv):
   self.out.mux(pkt)

  self.frame += 1
  if self.frame % 150 == 0:
   print(f'Rendered {self.frame}/{TOTAL_FRAMES} frames ({self.frame // FPS}s)', flush=True)

 def hold(self, frames: int):
  for _ in range(max(0, frames)):
   self.capture_one()

 def advance_to(self, target_frame: int):
  assert target_frame >= self.frame, (self.frame, target_frame)
  self.hold(target_frame - self.frame)

 def center_of(self, locator) -> tuple[float, float]:
  box = locator.first.bounding_box()
  assert box is not None, f'Locator not visible: {locator}'
  return box['x'] + box['width'] * 0.5, box['y'] + box['height'] * 0.5

 def glide_to(self, target, frames: int = 18, click: bool = False, offset=(0.0, 0.0)):
  if isinstance(target, tuple):
   tx, ty = target
  else:
   tx, ty = self.center_of(target)
  tx += offset[0]
  ty += offset[1]
  x0, y0 = self.cx, self.cy
  n = max(1, frames)
  for k in range(n):
   u = smootherstep((k + 1) / n)
   self.cx = x0 + (tx - x0) * u
   self.cy = y0 + (ty - y0) * u
   self.p.mouse.move(self.cx, self.cy)
   if click and k == n - 1:
    self.p.mouse.click(self.cx, self.cy)
    self.last_click_frame = self.frame
   self.capture_one()

 def drag_by(self, locator, dx: float, dy: float, glide_frames: int = 15, drag_frames: int = 28):
  self.glide_to(locator, frames=glide_frames, click=False)
  x0, y0 = self.cx, self.cy
  self.p.mouse.down()
  self.last_click_frame = self.frame
  for k in range(drag_frames):
   u = smootherstep((k + 1) / drag_frames)
   self.cx = x0 + dx * u
   self.cy = y0 + dy * u
   self.p.mouse.move(self.cx, self.cy)
   self.capture_one()
  self.p.mouse.up()


def render_promo():
 t_start = time.time()
 pcm, subs = build_voiceover()
 print('Voiceover track & SRT built OK:', OUT_WAV.name, OUT_SRT.name, flush=True)

 temp_silent = PROOF_DIR / 'promo-video-only.mp4'
 temp_aac = PROOF_DIR / 'promo-audio.m4a'

 # Encode clean 48 kHz AAC audio track
 with av.open(str(temp_aac), 'w', options={'movflags': '+faststart'}) as ao_cont:
  astream = ao_cont.add_stream('aac', rate=SR)
  astream.layout = 'mono'
  astream.bit_rate = 192000
  for pos in range(0, len(pcm), 1024):
   chunk = pcm[pos : pos + 1024].astype('float32')[None, :] / 32768.0
   af = av.AudioFrame.from_ndarray(chunk, format='fltp', layout='mono')
   af.pts = pos
   af.sample_rate = SR
   af.time_base = Fraction(1, SR)
   for pkt in astream.encode(af):
    ao_cont.mux(pkt)
  for pkt in astream.encode(None):
   ao_cont.mux(pkt)

 errors = []
 external = []

 with av.open(str(temp_silent), 'w', options={'movflags': '+faststart'}) as v_cont:
  vs = v_cont.add_stream('libx264', rate=FPS)
  vs.width = W
  vs.height = H
  vs.pix_fmt = 'yuv420p'
  vs.codec_context.color_range = 1
  vs.codec_context.colorspace = 6
  vs.options = {'crf': '15', 'preset': 'fast', 'threads': '8', 'g': '60'}

  with sync_playwright() as pw:
   browser = pw.chromium.launch(channel='chrome', headless=True, args=['--no-proxy-server', '--mute-audio'])
   ctx = browser.new_context(
    viewport={'width': W, 'height': H},
    device_scale_factor=SCALE,
    offline=True,
   )
   p = ctx.new_page()
   p.set_default_timeout(20000)
   p.on('pageerror', lambda e: errors.append(str(e)))
   p.on('request', lambda r: external.append(r.url) if r.url.startswith('http') else None)
   p.add_init_script(FAKE_AUDIO_INIT)
   p.add_init_script(CURSOR_INIT)

   p.clock.install(time=100_000)
   p.goto(SITE.resolve().as_uri(), wait_until='domcontentloaded')
   p.clock.resume()
   p.evaluate('document.fonts.ready')
   p.locator('.world.ready').wait_for()
   p.wait_for_timeout(1300)
   p.clock.pause_at(106_000)
   p.evaluate('window.__installPromoCursor()')

   d = PromoDirector(p, subs, vs, v_cont)

   # =========================================================================
   # ACT 1 (0..288, 0.0s - 9.6s): 展馆首页 · 章节目录、3D 地球与底部年表联动
   # =========================================================================
   d.hold(28)
   d.glide_to(p.locator('.series > button').nth(0), frames=22)  # 01 纸上留痕 · 敦煌
   d.aim_camera(1.13, 1340, 520, frames=30)
   d.hold(42)
   d.glide_to(p.locator('.series > button').nth(2), frames=20)  # 03 街道上的声音 · 巴黎
   d.hold(36)
   d.glide_to(p.locator('.series > button').nth(3), frames=18)  # 04 形状在说话 · 魏玛
   d.hold(44)
   d.aim_camera(1.0, 960, 540, frames=26)
   d.glide_to(p.locator('.deskrail .date').first, frames=24)  # 悬停底部年表 0868 · 敦煌
   d.hold(16)
   d.glide_to(p.locator('.deskrail .date').first, frames=12, click=True)  # 点击 0868 进入敦煌探索预览
   d.advance_to(288)

   # =========================================================================
   # ACT 2 (288..492, 9.6s - 16.4s): 自由探索 · 敦煌《金刚经》图版预览与收藏
   # =========================================================================
   d.hold(48)
   d.aim_camera(1.16, 1480, 420, frames=26)
   d.hold(18)
   d.glide_to(p.locator('.cityPeek [aria-label="收藏城市"]'), frames=20, click=True)
   d.hold(46)
   d.aim_camera(1.0, 960, 540, frames=24)
   d.advance_to(492)

   # =========================================================================
   # ACT 3 (492..810, 16.4s - 27.0s): `/` 快速查找「良友」与上海配音短片实机播放
   # =========================================================================
   d.glide_to(p.locator('.topsearch'), frames=16, click=True)
   d.aim_camera(1.10, 960, 410, frames=20)
   d.hold(10)
   p.locator('.qfinput input').fill('良')
   d.hold(10)
   p.locator('.qfinput input').fill('良友')
   d.hold(16)
   d.glide_to(p.locator('.qflist > button').first, frames=14, click=True)
   d.aim_camera(1.0, 960, 540, frames=22)
   d.hold(34)
   d.glide_to(p.locator('.cityPeek [aria-label="收藏城市"]'), frames=18, click=True)
   d.hold(14)
   d.glide_to(p.locator('.peeklinks button', has_text='短片'), frames=18, click=True)
   p.evaluate('document.fonts.ready')
   d.hold(6)
   # Seek Shanghai short to 6.05s (triptych masthead alignment segment) & hide inner CC to avoid double subtitles
   if p.locator('.controls button[title="字幕"].lit').count():
    p.locator('.controls button[title="字幕"]').click()
   p.evaluate('window.__fakeAudios && window.__fakeAudios.forEach(a => { a.currentTime = 24.05; })')
   d.show_cursor = False
   d.hold(124)
   d.show_cursor = True
   p.mouse.move(320, 48)
   d.cx, d.cy = 320.0, 48.0
   d.hold(4)
   d.glide_to(p.locator('.filmhead .back'), frames=14, click=True)
   d.advance_to(810)

   # =========================================================================
   # ACT 4 (810..990, 27.0s - 33.0s): 筛选连续浏览与八间主题印刷工坊
   # =========================================================================
   d.glide_to(p.locator('.scopes button', has_text='主片'), frames=14, click=True)
   d.hold(6)
   d.glide_to(p.locator('.placeMain', has_text='巴黎'), frames=14, click=True)
   d.hold(10)
   d.glide_to(p.locator('.peekstep [aria-label="下一座城市"]'), frames=16, click=True)  # -> 04 魏玛
   d.hold(24)
   d.glide_to(p.locator('.openroom'), frames=16, click=True)  # 印刷工坊
   d.hold(6)
   d.glide_to(p.locator('.stations button').nth(3), frames=14, click=True)  # 工坊 04 形状在说话
   d.hold(36)
   d.glide_to(p.locator('.workroom .back'), frames=12, click=True)
   d.advance_to(990)

   # =========================================================================
   # ACT 5 (990..1395, 33.0s - 46.5s): 苏黎世排字台 · 十二列瑞士网格试排
   # =========================================================================
   d.glide_to(p.locator('.peekstep [aria-label="下一座城市"]'), frames=15, click=True)  # -> 05 苏黎世
   d.hold(14)
   d.glide_to(p.locator('.peeklinks button', has_text='试排'), frames=16, click=True)
   p.locator('.press .frame canvas').wait_for()
   d.hold(20)
   d.glide_to(p.get_by_title('对齐网格 G', exact=True), frames=18, click=True)
   d.hold(8)
   p.get_by_label('网格列数', exact=True).first.select_option('12')
   d.aim_camera(1.15, 920, 520, frames=24)
   d.hold(16)
   d.drag_by(p.locator('.bbox'), dx=44, dy=-26, glide_frames=14, drag_frames=32)
   d.hold(12)
   d.drag_by(p.locator('.bbox'), dx=-44, dy=26, glide_frames=8, drag_frames=26)
   d.hold(18)
   d.aim_camera(1.0, 960, 540, frames=22)
   d.glide_to(p.get_by_title('对齐网格 G', exact=True), frames=18, click=True)  # 撤掉辅助线
   d.hold(14)
   d.glide_to(p.get_by_title('预览海报', exact=True), frames=18, click=True)  # 成稿预览
   d.hold(84)
   d.glide_to(p.locator('.press .back'), frames=12, click=True)  # 退出预览
   d.hold(6)
   d.glide_to(p.locator('.press .back'), frames=12, click=True)  # 返回档案
   d.hold(6)
   d.glide_to(p.locator('.exhibit .back'), frames=12, click=True)  # 返回探索
   d.advance_to(1395)

   # =========================================================================
   # ACT 6 (1395..1800, 46.5s - 60.0s): 四十八城索引墙与回归地球首页终章
   # =========================================================================
   d.glide_to(p.get_by_role('button', name='城市索引', exact=True), frames=15, click=True)
   d.hold(14)
   d.glide_to((960, 520), frames=12)
   for k in range(78):
    u = smoothstep((k + 1) / 78)
    p.locator('.modal.index .grid').evaluate(f'el => {{ el.scrollTop = {(u * 620):.1f}; }}')
    d.capture_one()
   d.hold(10)
   d.glide_to(p.locator('.modal .x'), frames=14, click=True)
   d.hold(6)
   d.glide_to(p.locator('.brand'), frames=14, click=True)  # 回到展馆首页
   d.hold(24)
   d.glide_to(p.locator('.series > button').nth(5), frames=20)  # 06 空白的分量 · 东京
   d.hold(36)
   d.glide_to(p.locator('.hero .outline'), frames=24)  # 悬停「自由探索」召唤
   d.show_cursor = False
   d.advance_to(TOTAL_FRAMES)

   assert d.frame == TOTAL_FRAMES
   ctx.close()
   browser.close()

  for pkt in vs.encode():
   v_cont.mux(pkt)

 assert not errors and not external, (errors, external)

 # Save 4x3 storyboard contact sheet
 if d.stills:
  board = Image.new('RGB', (1920, 810), (12, 10, 8))
  for idx, sp in enumerate(d.stills[:12]):
   thumb = Image.open(sp).resize((480, 270), Image.Resampling.BILINEAR)
   board.paste(thumb, ((idx % 4) * 480, (idx // 4) * 270))
  board.save(PROOF_DIR / 'storyboard.jpg', quality=93)

 # Mux H.264 video + 48 kHz AAC voiceover with faststart
 with (
  av.open(str(temp_silent)) as v_in,
  av.open(str(temp_aac)) as a_in,
  av.open(str(OUT_MP4), 'w', options={'movflags': '+faststart'}) as mux_out,
 ):
  sv = v_in.streams.video[0]
  sa = a_in.streams.audio[0]
  ov = mux_out.add_stream_from_template(sv)
  oa = mux_out.add_stream_from_template(sa)
  ap = (pkt for pkt in a_in.demux(sa) if pkt.dts is not None)
  q = next(ap, None)
  for pkt in v_in.demux(sv):
   if pkt.dts is None:
    continue
   while q is not None and q.dts * q.time_base <= pkt.dts * pkt.time_base:
    q.stream = oa
    mux_out.mux(q)
    q = next(ap, None)
   pkt.stream = ov
   mux_out.mux(pkt)
  while q is not None:
   q.stream = oa
   mux_out.mux(q)
   q = next(ap, None)

 temp_silent.unlink(missing_ok=True)
 temp_aac.unlink(missing_ok=True)

 # Strict A/V stream & waveform verification
 with av.open(str(OUT_MP4)) as chk:
  sv = chk.streams.video[0]
  sa = chk.streams.audio[0]
  v_dur = float(sv.duration * sv.time_base)
  a_dur = float(sa.duration * sa.time_base)
  assert (sv.width, sv.height) == (1920, 1080) and sv.frames == 1800 and sv.average_rate == 30
  assert abs(v_dur - 60.0) < 0.05 and abs(a_dur - 60.0) < 0.08 and sa.rate == 48000
  decoded_audio = np.concatenate([f.to_ndarray()[0] for f in chk.decode(audio=0)])[: len(pcm)]
  assert len(decoded_audio) == len(pcm) and len(peaks_1khz(decoded_audio)) == 0
  corr = float(
   np.dot(decoded_audio, pcm.astype('float32'))
   / (np.linalg.norm(decoded_audio) * np.linalg.norm(pcm.astype('float32')))
  )
  assert corr > 0.995, f'Audio correlation too low: {corr}'

 report = {
  'video': str(OUT_MP4.relative_to(ROOT)),
  'srt': str(OUT_SRT.relative_to(ROOT)),
  'wav': str(OUT_WAV.relative_to(ROOT)),
  'resolution': '1920x1080',
  'fps': 30,
  'frames': 1800,
  'durationSeconds': 60.0,
  'audioSampleRate': 48000,
  'audioCorrelation': round(corr, 5),
  'fileSizeBytes': OUT_MP4.stat().st_size,
  'elapsedSeconds': round(time.time() - t_start, 1),
  'errors': errors,
  'externalRequests': external,
 }
 (PROOF_DIR / 'promo-check.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
 print('60s Promo verified OK:', json.dumps(report, ensure_ascii=False), flush=True)


if __name__ == '__main__':
 render_promo()
