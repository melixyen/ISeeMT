<template>
  <!-- FrmV1 equivalent: fullscreen black window, no border -->
  <div
    class="frm-v1"
    @contextmenu.prevent="onRightClick"
    @click.left="onLeftClick"
  >
    <canvas ref="canvas" class="picture1"></canvas>

    <!-- Frame2: control panel, shown on right-click, hidden on left-click -->
    <div v-if="showPanel" class="frame2" @click.stop @change="normalizeInputs">
      <div class="frame2-caption">
        <span v-if="label1Visible && monitor" class="label1" @click="label1Visible = false">
          {{ t.monitor }} {{ monitor.id + 1 }} ({{ monitor.width }}×{{ monitor.height }})
        </span>
        {{ t.setColorOrAuto }}
      </div>

      <!-- Row 1: Color1 (R:G:B) / Gray -->
      <div class="row">
        <label class="opt-label">
          <input type="radio" v-model="colorMode" value="rgb"> {{ t.color1 }}
        </label>
        <span class="lbl">R:</span><input class="num3" v-model.number="rgb.r" min="0" max="255" type="number">
        <span class="lbl">G:</span><input class="num3" v-model.number="rgb.g" min="0" max="255" type="number">
        <span class="lbl">B:</span><input class="num3" v-model.number="rgb.b" min="0" max="255" type="number">
        <span class="lbl">{{ t.gray }}</span>
        <input class="num3" v-model.number="grayVal" min="0" max="255" type="number" @input="syncGrayToRgb">
        <button class="btn-sm" @click="decGray">_</button>
        <button class="btn-sm" @click="incGray">+</button>
        <span class="lbl">{{ t.pushLevel }}</span>
        <input class="num2" v-model.number="pushLevel" min="1" max="255" type="number">
      </div>

      <!-- Row 2: Auto Color Show -->
      <div class="row">
        <label class="opt-label">
          <input type="radio" v-model="colorMode" value="auto"> {{ t.autoColorShow }}
        </label>
        <select class="combo-sm" v-model="autoChannel">
          <option>Gray</option><option>Red</option><option>Green</option><option>Blue</option>
        </select>
        <span class="lbl">{{ t.pushLevel }}</span>
        <input class="num2" v-model.number="autoStep" min="1" max="255" type="number">
        <span class="lbl">{{ t.timer100ms }}</span>
        <input class="num2" v-model.number="autoTimerMult" min="1" max="99" type="number">
      </div>

      <!-- Row 3: Show Setting / hints / Close -->
      <div class="row row-hint">
        <button class="btn-wide" @click="showSetting">{{ t.showSetting }}</button>
        <div class="hints">
          <div class="hint-txt">{{ t.hintGray }}</div>
          <div class="hint-txt">{{ t.hintKeyboard }}</div>
        </div>
        <button class="btn-close" @click="handleClose">{{ t.close }}</button>
      </div>

      <hr class="sep">

      <!-- Row 4: Quick Back -->
      <div class="row">
        <span class="lbl">{{ t.quickBack }}</span>
        <label class="chk-label">
          <input type="checkbox" v-model="withGridLines"> {{ t.withGridLines }}
        </label>
        <button class="btn" @click="quickBack(255,255,255)">{{ t.whiteBack }}</button>
        <button class="btn" @click="quickBack(0,0,0)">{{ t.blackBack }}</button>
        <button class="btn" @click="quickBack(255,0,0)">{{ t.redBack }}</button>
        <button class="btn" @click="quickBack(0,255,0)">{{ t.greenBack }}</button>
        <button class="btn" @click="quickBack(0,0,255)">{{ t.blueBack }}</button>
      </div>

      <hr class="sep">

      <!-- Row 5: Color Table -->
      <div class="row">
        <button class="btn-wide2" @click="doColorTable">{{ t.colorTable }}</button>
        <span class="lbl">{{ t.level }}</span>
        <select class="combo-sm" v-model.number="ctLevel">
          <option :value="256">256</option><option :value="128">128</option>
          <option :value="64">64</option><option :value="32">32</option>
          <option :value="16">16</option>
        </select>
        <span class="lbl">{{ t.from }}</span>
        <select class="combo-sm" v-model="ctFrom">
          <option>Black</option><option>White</option>
        </select>
        <span class="lbl">{{ t.toRgb }}</span>
        <select class="combo-sm" v-model.number="ctR">
          <option :value="255">255</option><option :value="0">0</option>
        </select>
        <select class="combo-sm" v-model.number="ctG">
          <option :value="255">255</option><option :value="0">0</option>
        </select>
        <select class="combo-sm" v-model.number="ctB">
          <option :value="255">255</option><option :value="0">0</option>
        </select>
      </div>

      <hr class="sep">

      <!-- Row 6-8: Line tests -->
      <div class="row">
        <button class="btn-wide2" @click="doHorizontalLine">{{ t.horizontalLine }}</button>
        <button class="btn-wide2" @click="doVerticalLine">{{ t.verticalLine }}</button>
        <div style="flex:1"></div>
        <button class="btn" @click="doColorWall">{{ t.colorWall }}</button>
      </div>
      <div class="row row-small">
        <span class="lbl">{{ t.line1Color }}</span>
        <select class="combo-sm" v-model="line1Color">
          <option>Black</option><option>White</option><option>Red</option><option>Green</option><option>Blue</option>
        </select>
        <span class="lbl">{{ t.pixelWidth }}</span>
        <select class="combo-sm" v-model.number="lineW1">
          <option :value="1">1x</option><option :value="2">2x</option>
          <option :value="3">3x</option><option :value="4">4x</option>
        </select>
      </div>
      <div class="row row-small">
        <button class="btn-wide2" @click="doCrossLine">{{ t.crossLine }}</button>
        <span class="lbl">{{ t.crossBack }}</span>
        <select class="combo-sm" v-model="crossBack">
          <option>Black</option><option>White</option><option>Red</option><option>Green</option><option>Blue</option><option>Gray</option>
        </select>
        <span class="lbl">{{ t.line2Color }}</span>
        <select class="combo-sm" v-model="line2Color">
          <option>Black</option><option>White</option><option>Red</option><option>Green</option><option>Blue</option>
        </select>
        <span class="lbl">{{ t.pixelWidth }}</span>
        <select class="combo-sm" v-model.number="lineW2">
          <option :value="1">1x</option><option :value="2">2x</option>
          <option :value="3">3x</option><option :value="4">4x</option>
        </select>
      </div>

      <hr class="sep">

      <!-- Row 9: Contrast View + Stacks -->
      <div class="row">
        <span class="lbl">{{ t.contrastView }}</span>
        <button class="btn-sm2" @click="doCubeGrid">{{ t.cube }}</button>
        <span class="lbl">X:</span><input class="num2" v-model.number="cubeX" min="1" max="20" type="number">
        <span class="lbl">Y:</span><input class="num2" v-model.number="cubeY" min="1" max="20" type="number">
        <button class="btn" @click="doLightStack">{{ t.lightStack }}</button>
        <button class="btn" @click="doMedStack">{{ t.medStack }}</button>
        <button class="btn" @click="doLowStack">{{ t.lowStack }}</button>
        <button class="btn" @click="doDarkStack">{{ t.darkStack }}</button>
      </div>

      <hr class="sep">

      <!-- Row 10: Uniformity -->
      <div class="row">
        <span class="lbl">{{ t.uniformity }}</span>
        <button class="btn" @click="doUniformity(0,0,0, 255,255,255)">{{ t.black }}</button>
        <button class="btn" @click="doUniformity(255,255,255, 0,0,0)">{{ t.white }}</button>
        <button class="btn" @click="doUniformity(128,128,128, 0,0,0)">{{ t.gray128 }}</button>
        <button class="btn" @click="doUniformity(204,204,204, 0,0,0)">{{ t.gray204 }}</button>
        <button class="btn" @click="doUniformity(255,0,0, 0,0,0)">{{ t.red }}</button>
        <button class="btn" @click="doUniformity(0,255,0, 0,0,0)">{{ t.green }}</button>
        <button class="btn" @click="doUniformity(0,0,255, 0,0,0)">{{ t.blue }}</button>
      </div>

      <hr class="sep">

      <!-- Row 11: Dynamic -->
      <div class="row">
        <span class="lbl">{{ t.dynamic }}</span>
        <select class="combo-sm" v-model.number="timerInterval">
          <option :value="100">100ms</option><option :value="250">250ms</option>
          <option :value="500">500ms</option><option :value="1000">1000ms</option>
        </select>
        <button class="btn" @click="doGrayWave">{{ t.grayWave }}</button>
        <button class="btn" @click="doInterval">{{ t.interval }}</button>
        <button class="btn-sm2" @click="doAnimCube">{{ t.cube }}</button>
        <button class="btn-sm2" @click="doAnimCircle">{{ t.circle }}</button>
        <button class="btn" @click="doFullBack">{{ t.fullBack }}</button>
        <button class="btn-sm2" @click="do3Bar">{{ t.threeBar }}</button>
      </div>

      <hr class="sep">

      <!-- Row 12: Text View -->
      <div class="row">
        <span class="lbl">{{ t.textView }}</span>
        <span class="lbl">{{ t.grayLevel }}</span>
        <span class="lbl">{{ t.back }}</span>
        <input class="num3" v-model.number="textBK" min="0" max="255" type="number">
        <span class="lbl">{{ t.font }}</span>
        <input class="num3" v-model.number="textFont" min="0" max="255" type="number">
        <button class="btn" @click="doText1">Text1</button>
        <button class="btn" @click="doText2">Text2</button>
        <button class="btn" @click="doText3">Text3</button>
      </div>
    </div><!-- end frame2 -->
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '../composables/useI18n.js'

let tauriInvoke = null
const initTauri = async () => {
  try {
    if (typeof window !== 'undefined' && window.__TAURI_INTERNALS__) {
      const m = await import('@tauri-apps/api/core')
      tauriInvoke = m.invoke
    }
  } catch {}
}
const invoke = async (cmd, args) => {
  if (!tauriInvoke && typeof window !== 'undefined' && window.__TAURI_INTERNALS__) await initTauri()
  if (tauriInvoke) return tauriInvoke(cmd, args)
  return null
}

const props = defineProps({
  monitor: { type: Object, default: null },
  lang: { type: String, default: 'en' }
})
const emit = defineEmits(['close'])
const t = useI18n(computed(() => props.lang))

// ── refs ──────────────────────────────────────────────────────────────────
const canvas = ref(null)
let ctx = null
const showPanel = ref(true)
const label1Visible = ref(true)

// Color / gray settings
const colorMode = ref('rgb')  // 'rgb' | 'auto'
const rgb = ref({ r: 0, g: 0, b: 0 })
const grayVal = ref(0)
const pushLevel = ref(1)
const autoChannel = ref('Gray')
const autoStep = ref(1)
const autoTimerMult = ref(10)

// Line settings
const withGridLines = ref(false)
const line1Color = ref('Black')
const line2Color = ref('White')
const lineW1 = ref(1)
const lineW2 = ref(1)
const crossBack = ref('Black')

// Color table settings
const ctLevel = ref(256)
const ctFrom = ref('Black')
const ctR = ref(255)
const ctG = ref(255)
const ctB = ref(255)

// Cube grid
const cubeX = ref(4)
const cubeY = ref(4)

// Text settings
const textBK = ref(0)
const textFont = ref(255)

// Animation timer
const timerInterval = ref(250)
let animHandle = null
let timeAdd = 0

// ── helpers ───────────────────────────────────────────────────────────────
// The canvas is sized in physical pixels, so all drawing units are physical pixels.
// Text is multiplied by dpr() to keep its normal reading size.
const dpr = () => window.devicePixelRatio || 1

// Resizing a canvas clears it: remember how to redraw what is on screen.
// `draw` must capture its parameters instead of reading refs, because the panel
// inputs may have changed since the pattern was shown.
let lastDraw = null
const paint = (draw) => { lastDraw = draw; draw() }

const W = () => canvas.value.width
const H = () => canvas.value.height

const wordColor = (name) => {
  switch (name) {
    case 'White': return [255,255,255]
    case 'Black': return [0,0,0]
    case 'Red':   return [255,0,0]
    case 'Green': return [0,255,0]
    case 'Blue':  return [0,0,255]
    case 'Gray':  return [128,128,128]
    default:      return [0,0,0]
  }
}

const fillRect = (x, y, w, h, r, g, b) => {
  ctx.fillStyle = `rgb(${r},${g},${b})`
  ctx.fillRect(x, y, w, h)
}

const fillScreen = (r, g, b) => fillRect(0, 0, W(), H(), r, g, b)

const stopAnim = () => {
  if (animHandle !== null) { clearTimeout(animHandle); animHandle = null }
}

// Draw the 4-line grid (9-point cross) matching Line9a in VB2005
const drawLine9a = (r, g, b) => {
  // fillRect on whole pixels: stroke() at integer coordinates blurs over 2 pixels
  const w = W(), h = H()
  for (let i = 1; i <= 2; i++) {
    fillRect(0, Math.floor(i * h / 3), w, 1, r, g, b)
    fillRect(Math.floor(i * w / 3), 0, 1, h, r, g, b)
  }
}

// GTable: matches VB2005 GTable function exactly
// tCR,tCG,tCB: target color 0-255; CLevel: step count; CRtoL: invert
const drawGTable = (tCR, tCG, tCB, CLevel, CRtoL) => {
  if (CLevel <= 1) return
  const w = W(), h = H()
  let McWR = (w / CLevel) * (256 - tCR)
  let McWG = (w / CLevel) * (256 - tCG)
  let McWB = (w / CLevel) * (256 - tCB)
  const McWRP = McWR, McWGP = McWG, McWBP = McWB
  let rr = 0, gg = 0, bb = 0
  const step = Math.floor(255 / (CLevel - 1))

  for (let x = 0; x <= w; x++) {
    if (x - McWR > 0) { McWR += McWRP; rr = Math.min(255, rr + step) }
    if (x - McWG > 0) { McWG += McWGP; gg = Math.min(255, gg + step) }
    if (x - McWB > 0) { McWB += McWBP; bb = Math.min(255, bb + step) }
    ctx.fillStyle = CRtoL
      ? `rgb(${255-rr},${255-gg},${255-bb})`
      : `rgb(${rr},${gg},${bb})`
    ctx.fillRect(x, 0, 1, h)
  }
}

// LevelStack: matches VB2005 LevelStack function
const drawLevelStack = (SColor, EColor, CStep, wordColorA) => {
  const w = W(), h = H()
  const BWidth = Math.floor(w / 64)
  const BHeight = Math.floor(h / 64)
  let MaW = 0, MaH = 0, MbW = w, MbH = h
  let Vx1 = 0
  const [wcR, wcG, wcB] = wordColor(wordColorA)

  ctx.font = `${Math.max(10, Math.floor(h / 40))}px "MS Sans Serif", sans-serif`

  const loop = CStep > 0
    ? (i) => i <= EColor
    : (i) => i >= EColor

  for (let i = SColor; loop(i); i += CStep) {
    fillRect(MaW, MaH, MbW - MaW, MbH - MaH, i, i, i)
    ctx.fillStyle = `rgb(${wcR},${wcG},${wcB})`
    ctx.fillText(String(Vx1), MaW + 2, MaH + BHeight + 12 * dpr())
    MaW += BWidth; MbW -= BWidth
    MaH += BHeight; MbH -= BHeight
    Vx1++
  }
  // Draw final level count text in center
  const finalI = EColor
  const finalGray = finalI < 0 ? 0 : finalI > 255 ? 255 : finalI
  ctx.fillStyle = `rgb(${wcR},${wcG},${wcB})`
  ctx.font = `${Math.max(12, Math.floor(h / 36))}px "MS Sans Serif", sans-serif`
  const cx = Math.floor(w / 2.7)
  const tl = t.value
  const suffix = tl.stackSuffix ? ' ' + tl.stackSuffix : ''
  ctx.fillText(`${tl.stackFrom} ${SColor} ${tl.stackTo} ${EColor} ${tl.stackStep} ${CStep}${suffix}`, cx, Math.floor(h / 2.5))
  ctx.fillText(`${tl.stackCheck} ${Vx1} ${tl.stackLevels}`, cx, Math.floor(h / 2.3))
}

// Uniformity: matches VB2005 Uniformity function
const drawUniformity = (ccUniR, ccUniG, ccUniB, ccBkR, ccBkG, ccBkB) => {
  const w = W(), h = H()
  fillScreen(ccBkR, ccBkG, ccBkB)
  const MaW = Math.floor(w / 4)
  const MaH = Math.floor(h / 4)
  const HalfX = Math.floor(w / 2)
  const HalfY = Math.floor(h / 2)
  const McX = HalfX - Math.floor(MaW / 2)
  const McY = HalfY - Math.floor(MaH / 2)
  fillRect(McX, McY, MaW, MaH, ccUniR, ccUniG, ccUniB)
  fillRect(0, 0, MaW, MaH, ccUniR, ccUniG, ccUniB)
  fillRect(0, h - MaH, MaW, MaH, ccUniR, ccUniG, ccUniB)
  fillRect(w - MaW, 0, MaW, MaH, ccUniR, ccUniG, ccUniB)
  fillRect(w - MaW, h - MaH, MaW, MaH, ccUniR, ccUniG, ccUniB)
}

// ── pattern handlers ──────────────────────────────────────────────────────

const hidePanel = () => { showPanel.value = false }

// Cleared number inputs hold '' and typed values ignore min/max
const clampNum = (v, min, max) =>
  Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : min

// Runs on "change", which fires before the click on any panel button
const normalizeInputs = () => {
  const c = rgb.value
  for (const k of ['r', 'g', 'b']) c[k] = clampNum(c[k], 0, 255)
  for (const [field, min, max] of [
    [grayVal, 0, 255], [pushLevel, 1, 255],
    [autoStep, 1, 255], [autoTimerMult, 1, 99],
    [cubeX, 1, 20], [cubeY, 1, 20],
    [textBK, 0, 255], [textFont, 0, 255],
  ]) field.value = clampNum(field.value, min, max)
}

const syncGrayToRgb = () => {
  const v = clampNum(grayVal.value, 0, 255)
  rgb.value = { r: v, g: v, b: v }
}

// Gray moves all channels together. For a color only the non-zero channels move,
// and never down to 0, so stepping a pure red keeps it pure red.
const stepColor = (delta) => {
  const { r, g, b } = rgb.value
  if (r === g && g === b) {
    grayVal.value = clampNum(r + delta, 0, 255)
    syncGrayToRgb()
  } else {
    const step = (v) => (v === 0 ? 0 : clampNum(v + delta, 1, 255))
    rgb.value = { r: step(r), g: step(g), b: step(b) }
  }
}
const incGray = () => stepColor(pushLevel.value)
const decGray = () => stepColor(-pushLevel.value)

const showSetting = () => {
  stopAnim()
  if (colorMode.value === 'rgb') {
    const { r, g, b } = rgb.value
    paint(() => fillScreen(r, g, b))
  } else {
    // Auto Color Show: cycle from 0 to 255
    let i = 0
    const step = autoStep.value
    const delay = autoTimerMult.value * 99
    const run = () => {
      let r = 0, g = 0, b = 0
      if (autoChannel.value === 'Gray') { r = i; g = i; b = i }
      else if (autoChannel.value === 'Red') r = i
      else if (autoChannel.value === 'Green') g = i
      else if (autoChannel.value === 'Blue') b = i
      paint(() => fillScreen(r, g, b))
      if (i < 255) {
        i = Math.min(255, i + step)
        animHandle = setTimeout(run, delay)
      }
    }
    run()
  }
  hidePanel()
}

const quickBack = (r, g, b) => {
  stopAnim()
  const grid = withGridLines.value
  paint(() => {
    fillScreen(r, g, b)
    if (grid) drawLine9a(255 - r, 255 - g, 255 - b)
  })
  hidePanel()
}

// Color Table (Command9): GTable gradient with user-specified level/from/toRGB
const doColorTable = () => {
  stopAnim()
  const BW = ctFrom.value === 'White'
  const r = ctR.value, g = ctG.value, b = ctB.value, level = ctLevel.value
  paint(() => {
    if (!BW) {
      drawGTable(r, g, b, level, false)
    } else {
      drawGTable(255 - r, 255 - g, 255 - b, level, true)
    }
  })
  hidePanel()
}

// Color Wall (Command14): complex rainbow pattern, black background
const drawColorWallPattern = () => {
  const w = W(), h = H()
  fillScreen(0, 0, 0)   // VB2005: Picture1.BackColor = vbBlack
  const C1W = (w / 2) / 256
  const C1H = h / 32
  const C1RH = 3 * C1H, C1GH = 4 * C1H, C1BH = 5 * C1H
  const C1WH = 6 * C1H
  const HalfX = w / 2

  for (let i = 0; i < 256; i++) {
    const x0 = i * C1W
    fillRect(x0,          C1RH, C1W + 1, C1H, i, 0, 0)
    fillRect(x0,          C1GH, C1W + 1, C1H, 0, i, 0)
    fillRect(x0,          C1BH, C1W + 1, C1H, 0, 0, i)
    fillRect(i*C1W*2,     C1WH + C1H, C1W*2 + 1, C1H, i, i, i)
    fillRect(HalfX + x0,  C1RH, C1W + 1, C1H, 255, i, i)
    fillRect(HalfX + x0,  C1GH, C1W + 1, C1H, i, 255, i)
    fillRect(HalfX + x0,  C1BH, C1W + 1, C1H, i, i, 255)
  }

  const HalfY = h / 2
  const colorV = [
    [255,0,255],[255,0,127],[255,0,0],[255,127,0],
    [255,255,0],[0,255,0],[0,255,255],[0,0,255]
  ]
  const MaW = Math.floor(w / 16), MaH = Math.floor(h / 6)
  const BWidth = Math.floor(w / 64), BHeight = Math.floor(h / 64)
  const TmpXs = HalfX - 4 * MaW - 4 * BWidth
  for (let i = 0; i < 8; i++) {
    const x = TmpXs + i * (MaW + BWidth)
    const [cr, cg, cb] = colorV[i]
    fillRect(x, HalfY - MaH - BHeight, MaW, MaH, cr, cg, cb)
  }

  const D1Y = HalfY + 6 * BHeight + MaH
  const D1H = Math.floor((h - D1Y) / 3)
  const D1W = Math.floor(w / 16)
  for (let i = 0; i < 16; i++) {
    fillRect(i * D1W, D1Y,          D1W, D1H, i * 17, 0, 0)
    fillRect(i * D1W, D1Y + D1H,    D1W, D1H, 0, i * 17, 0)
    fillRect(i * D1W, D1Y + 2*D1H,  D1W, D1H, 0, 0, i * 17)
  }

  const crT = buildColorWheel()
  let Mtmp2 = TmpXs
  for (let j = 0; j <= 18; j++) {
    const [cr, cg, cb] = crT[j]
    fillRect(Mtmp2, HalfY + BHeight, BWidth, BHeight + MaH, cr, cg, cb)
    Mtmp2 += BWidth * 2
  }
}

const buildColorWheel = () => {
  const crT = Array(19).fill(null).map(() => [0,0,0])
  crT[0] = [0,0,0]
  for (let k = 1; k <= 6; k++) {
    const Vx1 = Math.round((2 - (k % 2)) * 127.5)
    const Vx2 = Math.round(Math.floor((k - 1) / 2) * 127.5)
    crT[k] = [Vx1, Vx2, 0]
    crT[k + 6] = [0, Vx1, Vx2]
    crT[k + 12] = [Vx2, 0, Vx1]
  }
  // Reorder like VB2005 crT1 logic
  const crT1 = Array(19).fill(null).map(() => [0,0,0])
  for (let k = 1; k <= 3; k++) {
    crT1[k*6-5] = crT[k*6-4]; crT1[k*6-4] = crT[k*6-5]
    crT1[k*6-3] = crT[k*6-2]; crT1[k*6-2] = crT[k*6]
    crT1[k*6-1] = crT[k*6-3]; crT1[k*6] = crT[k*6-1]
  }
  for (let k = 1; k <= 15; k++) crT[k + 3] = crT1[k]
  for (let k = 1; k <= 3; k++) crT[k] = crT1[k + 15]
  return crT
}

// Alternating stripes: LP1 pixels of color 1, then LP2 pixels of color 2.
// VB2005 drew in twips (15 twips = 1 pixel), so its "i * 15" is pixel i here.
const drawStripes = (vertical, LP1, LP2, c1, c2) => {
  const w = W(), h = H()
  const end = vertical ? w : h
  const stripe = (pos, size, c) => vertical
    ? fillRect(pos, 0, size, h, ...c)
    : fillRect(0, pos, w, size, ...c)
  for (let pos = 0; pos < end; pos += LP1 + LP2) {
    stripe(pos, LP1, c1)
    stripe(pos + LP1, LP2, c2)
  }
}

const doStripes = (vertical) => {
  stopAnim()
  const LP1 = lineW1.value, LP2 = lineW2.value
  const c1 = wordColor(line1Color.value), c2 = wordColor(line2Color.value)
  paint(() => drawStripes(vertical, LP1, LP2, c1, c2))
  hidePanel()
}
const doHorizontalLine = () => doStripes(false)
const doVerticalLine = () => doStripes(true)

// 1-pixel lines, one every (LP + 1) pixels
const doCrossLine = () => {
  stopAnim()
  const LP1 = lineW1.value, LP2 = lineW2.value
  const bg = wordColor(crossBack.value)
  const c1 = wordColor(line1Color.value), c2 = wordColor(line2Color.value)
  paint(() => {
    const w = W(), h = H()
    fillScreen(...bg)
    for (let y = 0; y < h; y += LP1 + 1) fillRect(0, y, w, 1, ...c1)
    for (let x = 0; x < w; x += LP2 + 1) fillRect(x, 0, 1, h, ...c2)
  })
  hidePanel()
}

const doColorWall = () => {
  stopAnim()
  paint(drawColorWallPattern)
  hidePanel()
}

const doCubeGrid = () => {
  stopAnim()
  const WX = cubeX.value, WY = cubeY.value
  paint(() => {
    const M4W = Math.floor(W() / WX), M4H = Math.floor(H() / WY)
    for (let i = 1; i <= WX; i++) {
      for (let j = 1; j <= WY; j++) {
        const color = (i + j) % 2 === 0 ? [0,0,0] : [255,255,255]
        fillRect((i-1)*M4W, (j-1)*M4H, M4W, M4H, ...color)
      }
    }
  })
  hidePanel()
}

const doLightStack = () => { stopAnim(); paint(() => drawLevelStack(207, 255, 3, 'Black')); hidePanel() }
const doMedStack   = () => { stopAnim(); paint(() => drawLevelStack(110, 172, 2, 'White')); hidePanel() }
const doLowStack   = () => { stopAnim(); paint(() => drawLevelStack(72, 0, -6, 'White'));   hidePanel() }
const doDarkStack  = () => { stopAnim(); paint(() => drawLevelStack(48, 0, -3, 'White'));   hidePanel() }

const doUniformity = (ur, ug, ub, br, bg, bb) => {
  stopAnim(); paint(() => drawUniformity(ur,ug,ub,br,bg,bb)); hidePanel()
}

// Gray Wave animation (Timer1, TimeSel=1)
const doGrayWave = () => {
  stopAnim(); timeAdd = 0; hidePanel()
  const interval = timerInterval.value
  const tick = () => {
    timeAdd++
    const level = Math.pow(2, timeAdd < 8 ? timeAdd : 16 - timeAdd)
    paint(() => drawGTable(255, 255, 255, level, false))
    if (timeAdd >= 15) timeAdd = 0
    animHandle = setTimeout(tick, interval)
  }
  animHandle = setTimeout(tick, interval)
}

// Interval animation (Timer1, TimeSel=2) - inverts at second half
const doInterval = () => {
  stopAnim(); timeAdd = 0; hidePanel()
  const interval = timerInterval.value
  const tick = () => {
    timeAdd++
    const level = Math.pow(2, timeAdd < 8 ? timeAdd : 16 - timeAdd)
    const inverted = timeAdd >= 8
    paint(() => drawGTable(255, 255, 255, level, inverted))
    if (timeAdd >= 15) timeAdd = 0
    animHandle = setTimeout(tick, interval)
  }
  animHandle = setTimeout(tick, interval)
}

// Cube animation (Timer2): black rectangle circles around white screen border
const doAnimCube = () => {
  stopAnim(); timeAdd = 0; hidePanel()
  const interval = timerInterval.value
  const tick = () => {
    timeAdd++
    const t = timeAdd
    paint(() => {
      const w = W(), h = H()
      const MaW = Math.floor(w / 5), MaH = Math.floor(h / 5)
      fillScreen(255, 255, 255)
      if (t >= 1 && t <= 5) {
        fillRect((t-1)*MaW, 0, MaW, MaH, 0, 0, 0)
      } else if (t >= 6 && t <= 9) {
        fillRect(w-MaW, (t-5)*MaH, MaW, MaH, 0, 0, 0)
      } else if (t >= 10 && t <= 13) {
        fillRect((13-t)*MaW, h-MaH, MaW, MaH, 0, 0, 0)
      } else if (t >= 14 && t <= 16) {
        fillRect(0, (17-t)*MaH, MaW, MaH, 0, 0, 0)
      }
    })
    if (timeAdd >= 16) timeAdd = 0
    animHandle = setTimeout(tick, interval)
  }
  animHandle = setTimeout(tick, interval)
}

// Circle animation (Timer3): shrinking solid circle
const doAnimCircle = () => {
  stopAnim(); timeAdd = 0; hidePanel()
  const interval = Math.min(500, timerInterval.value)
  const MCut = Math.floor(1000 / interval)
  const tick = () => {
    timeAdd++
    const step = timeAdd
    paint(() => {
      const w = W(), h = H()
      const HfW = w / 2, HfH = h / 2
      const MaH = (HfH - h / 24) / MCut
      fillScreen(255, 255, 255)
      const radius = HfH - step * MaH
      if (radius > 0) {
        ctx.fillStyle = 'rgb(0,0,0)'
        ctx.beginPath()
        ctx.arc(HfW, HfH, radius, 0, Math.PI * 2)
        ctx.fill()
      }
    })
    if (timeAdd >= MCut) {
      timeAdd = 0
      // Pause 5 seconds then restart
      animHandle = setTimeout(tick, 5000)
      return
    }
    animHandle = setTimeout(tick, interval)
  }
  animHandle = setTimeout(tick, interval)
}

// Full Back: black/white flash (Timer4 Case 1)
const doFullBack = () => {
  stopAnim(); timeAdd = 0; hidePanel()
  const interval = timerInterval.value
  let isBlack = true
  const tick = () => {
    const v = isBlack ? 0 : 255
    paint(() => fillScreen(v, v, v))
    isBlack = !isBlack
    animHandle = setTimeout(tick, interval)
  }
  animHandle = setTimeout(tick, interval)
}

// 3-Bar: alternating black/white with center horizontal bar (Timer4 Case 2)
const do3Bar = () => {
  stopAnim(); timeAdd = 0; hidePanel()
  const interval = timerInterval.value
  let phase = 1
  const tick = () => {
    const current = phase
    paint(() => {
      const w = W(), h = H()
      const TfH = Math.floor(h / 3)
      if (current === 1) {
        fillScreen(0, 0, 0)
        fillRect(0, TfH, w, TfH, 255, 255, 255)
      } else {
        fillScreen(255, 255, 255)
        fillRect(0, TfH, w, TfH, 0, 0, 0)
      }
    })
    phase = phase === 1 ? 2 : 1
    animHandle = setTimeout(tick, interval)
  }
  animHandle = setTimeout(tick, interval)
}

// Text1: fills screen with repeating text, 8pt
const doText1 = () => {
  stopAnim()
  const CBK = textBK.value, CC = textFont.value
  const srcText = t.value.text1Src
  paint(() => {
    const w = W(), h = H(), k = dpr()
    fillScreen(CBK, CBK, CBK)
    ctx.fillStyle = `rgb(${CC},${CC},${CC})`
    ctx.font = `${11 * k}px "MS Sans Serif", monospace`
    const charW = 6.5 * k, lineH = 14 * k
    const charsPerLine = Math.ceil(w / charW)
    const lines = Math.ceil(h / lineH)
    let line = ''
    while (line.length < charsPerLine + srcText.length) line += srcText
    for (let i = 0; i < lines; i++) {
      ctx.fillText(line, 0, (i + 1) * lineH)
    }
  })
  hidePanel()
}

// Text2: varying font sizes
const doText2 = () => {
  stopAnim()
  const CBK = textBK.value, CC = textFont.value
  const srcText = t.value.text2Src
  paint(() => {
    const w = W(), h = H(), k = dpr()
    fillScreen(CBK, CBK, CBK)
    ctx.fillStyle = `rgb(${CC},${CC},${CC})`
    const charsPerLine = Math.ceil(w / (7 * k))
    let line = ''
    while (line.length < charsPerLine + srcText.length) line += srcText
    let y = 0, rowIdx = 0
    while (y < h) {
      const sz = (rowIdx % 9) + 6 - 0.25 * (rowIdx % 9)
      ctx.font = `${sz * k}px "MS Serif", serif`
      const lh = Math.ceil(sz * 1.4 * k)
      ctx.fillText(`Size:${sz.toFixed(2)}  ` + line, 0, y + lh)
      y += lh
      if (rowIdx % 9 === 8) { y += 4 * k }
      rowIdx++
    }
  })
  hidePanel()
}

// Text3: multi-paragraph colored text
const doText3 = () => {
  stopAnim()
  const CBK = textBK.value, CC = textFont.value
  const scrText = t.value.text3Lines
  paint(() => {
    const w = W(), h = H(), k = dpr()
    fillScreen(CBK, CBK, CBK)
    const tmpCw = [
      [0,0,0], [CC,0,0], [CC,CC,0], [0,CC,0],
      [0,CC,CC], [0,0,CC], [CC,0,CC], [CC,CC,CC]
    ]
    const lineH = 16 * k
    const charsPerLine = Math.ceil(w / (8 * k))
    // Build repeated lines
    const lines = []
    for (let s = 0; s < 5; s++) {
      let t = ''; while (t.length < charsPerLine + scrText[s].length) t += scrText[s]
      lines.push(t)
    }
    ctx.font = `${13 * k}px "MS Sans Serif", monospace`
    let y = lineH, row = 0
    while (y < h) {
      const si = row % 5
      const ci = row % 8
      const [cr,cg,cb] = tmpCw[ci]
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`
      // Rotate line string by 30 chars per row
      const rotated = lines[si].substring(row * 30 % scrText[si].length) + lines[si]
      ctx.fillText(rotated, 0, y)
      y += lineH
      row++
    }
  })
  hidePanel()
}

const handleClose = async () => {
  stopAnim()
  try {
    await invoke('close_window')
  } catch {
    emit('close')
  }
}

// ── mouse/keyboard ────────────────────────────────────────────────────────
const onRightClick = () => {
  stopAnim()
  showPanel.value = true
  label1Visible.value = true
}

const onLeftClick = () => {
  if (!showPanel.value) return
  showPanel.value = false
}

const handleKey = (e) => {
  if (e.key === 'Escape') { handleClose(); return }
  if (showPanel.value) return
  if (e.key === '+' || e.key === '=') { incGray(); showSetting() }
  if (e.key === '-') { decGray(); showSetting() }
}

// ── canvas init ───────────────────────────────────────────────────────────
const resizeCanvas = (width, height) => {
  const el = canvas.value
  if (!el || (el.width === width && el.height === height)) return
  el.width = width
  el.height = height
  lastDraw?.()
}

const fitCanvas = () => resizeCanvas(
  Math.round(window.innerWidth * dpr()),
  Math.round(window.innerHeight * dpr())
)

// Exact physical size where supported; rounding innerWidth * dpr can be 1px off
// at fractional scaling, which would blur 1-pixel lines.
let resizeObserver = null
const watchCanvasSize = () => {
  try {
    resizeObserver = new ResizeObserver(([entry]) => {
      const { inlineSize, blockSize } = entry.devicePixelContentBoxSize[0]
      resizeCanvas(inlineSize, blockSize)
    })
    resizeObserver.observe(canvas.value, { box: 'device-pixel-content-box' })
  } catch {
    // WebKit has no device-pixel-content-box
    resizeObserver = null
    window.addEventListener('resize', fitCanvas)
  }
}

onMounted(() => {
  ctx = canvas.value.getContext('2d')
  fitCanvas()
  paint(() => fillScreen(128, 128, 128))  // VB default: gray BackColor
  watchCanvasSize()
  window.addEventListener('keydown', handleKey)
})

onUnmounted(() => {
  stopAnim()
  resizeObserver?.disconnect()
  window.removeEventListener('resize', fitCanvas)
  window.removeEventListener('keydown', handleKey)
})
</script>

<style scoped>
/* FrmV1: black, no border, fullscreen */
.frm-v1 {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #000;
  cursor: default;
  user-select: none;
}

.picture1 {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 100%;
}

/* Frame2: VB6-style control panel, appears on top-left */
.frame2 {
  position: absolute;
  top: 24px;
  left: 24px;
  width: 580px;
  background: #d4d0c8;
  border: 2px solid;
  border-color: #fff #808080 #808080 #fff;
  font-family: "MS Sans Serif", "Tahoma", sans-serif;
  font-size: 11px;
  color: #000;
  padding: 4px 6px 6px 6px;
  z-index: 1000;
  box-shadow: 2px 2px 6px rgba(0,0,0,0.5);
}

.frame2-caption {
  font-size: 11px;
  margin-bottom: 4px;
  color: #000;
  display: flex;
  align-items: center;
  gap: 4px;
}

.label1 {
  display: inline-block;
  background: #e0e0e0;
  border: 1px solid #808080;
  padding: 0 4px;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
}

.row {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-wrap: nowrap;
  margin-bottom: 3px;
}
.row-small { margin-bottom: 2px; }
.row-hint { align-items: flex-start; gap: 4px; }

.sep {
  border: none;
  border-top: 1px solid #808080;
  margin: 3px 0;
}

.lbl {
  white-space: nowrap;
  font-size: 11px;
}

.opt-label {
  display: flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  font-size: 11px;
  cursor: pointer;
}
.opt-label input[type="radio"] { margin: 0 2px 0 0; }

.chk-label {
  display: flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  font-size: 11px;
  cursor: pointer;
}

/* Classic VB6 buttons */
.btn, .btn-sm, .btn-sm2, .btn-wide, .btn-wide2, .btn-close {
  font-family: "MS Sans Serif", "Tahoma", sans-serif;
  font-size: 11px;
  background: #d4d0c8;
  border: 2px solid;
  border-color: #fff #808080 #808080 #fff;
  cursor: pointer;
  padding: 1px 4px;
  height: 22px;
  white-space: nowrap;
  color: #000;
}
.btn          { min-width: 58px; }
.btn-sm       { min-width: 20px; padding: 1px 3px; }
.btn-sm2      { min-width: 40px; }
.btn-wide     { min-width: 140px; }
.btn-wide2    { min-width: 90px; }
.btn-close    { min-width: 58px; }

.btn:active, .btn-sm:active, .btn-sm2:active,
.btn-wide:active, .btn-wide2:active, .btn-close:active {
  border-color: #808080 #fff #fff #808080;
  padding: 2px 3px 0 5px;
}
.btn:hover, .btn-sm:hover, .btn-sm2:hover,
.btn-wide:hover, .btn-wide2:hover, .btn-close:hover {
  background: #c8c4bc;
}

.btn-close { background: #d4d0c8; }

.hints {
  flex: 1;
  font-size: 10px;
  color: #333;
  line-height: 1.4;
}
.hint-txt { font-size: 10px; color: #333; white-space: nowrap; }

/* Combos and number inputs */
.combo-sm {
  font-family: "MS Sans Serif", "Tahoma", sans-serif;
  font-size: 11px;
  background: #fff;
  border: 2px solid;
  border-color: #808080 #fff #fff #808080;
  height: 20px;
  padding: 0 1px;
}

.num3, .num2 {
  font-family: "MS Sans Serif", "Tahoma", sans-serif;
  font-size: 11px;
  background: #fff;
  border: 2px solid;
  border-color: #808080 #fff #fff #808080;
  height: 20px;
  padding: 0 2px;
  text-align: center;
}
.num3 { width: 42px; }
.num2 { width: 32px; }
</style>
