/*!
 * Adapted from WebGL Fluid Simulation by Pavel Dobryakov.
 * https://github.com/PavelDoGreat/WebGL-Fluid-Simulation
 * Copyright (c) 2017 Pavel Dobryakov
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

const SIM_RES = 128
const INTRO_SECONDS = 1.5
const SETTLE_SECONDS = 5
const RECOVERY_RATE = 1.85
const SHARPEN_AT = -Math.log(0.05) / RECOVERY_RATE
const SHARPEN_SECONDS = 0.4
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const coarsePointer = matchMedia('(pointer: coarse)')

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = corner;
  gl_Position = vec4(corner * 2.0 - 1.0, 0, 1);
}`

const fragment = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 result;
`

// Each input adds a moving dipole (two counter-rotating eddies) to the velocity
// field. This gives a local, nearly divergence-free push without pressure passes.
const input = `
uniform vec4 strokes[5]; // xy: center, zw: direction in units of the short edge
uniform vec3 deposits[5]; // amount of black ink, amount of vermilion, radius
uniform int count;
uniform vec2 aspect;
uniform float dt;
vec2 backtrace(sampler2D velocity) {
  return uv - dt * texture(velocity, uv).xy / aspect;
}
`

const velocityShader = input + `
uniform sampler2D velocity;
void main() {
  vec2 flow = texture(velocity, backtrace(velocity)).xy * exp(-4.5 * dt);
  for (int i = 0; i < count; ++i) {
    vec2 p = (uv - strokes[i].xy) * aspect;
    vec2 direction = strokes[i].zw;
    float spread = deposits[i].z * 2.9;
    vec2 q = p / spread;
    // Curl of a Gaussian stream function with a linear directional term.
    vec2 normal = vec2(-direction.y, direction.x);
    flow += (direction - 2.0 * vec2(q.y, -q.x) * dot(q, normal)) * exp(-dot(q, q));
  }
  float edge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  result = vec4(clamp(flow, -1.9, 1.9) * smoothstep(0.0, 0.025, edge), 0, 1);
}`

const maskShader = `
uniform sampler2D mask;
uniform vec4 maskBox;
float glyphAt(vec2 point) {
  vec2 p = (point - maskBox.xy) / maskBox.zw;
  if (any(lessThan(p, vec2(0))) || any(greaterThan(p, vec2(1)))) return 0.0;
  return texture(mask, p).a;
}
`

const dyeShader = input + maskShader + `
uniform sampler2D dye;
uniform sampler2D velocity;
uniform float opening;
uniform float recovery;
uniform float diffusion;
uniform vec2 pixel;
uniform vec4 openingBoxes[2];
uniform int openingCount;

float openingWash(vec4 box) {
  vec2 p = (uv - box.xy) / box.zw - 0.5;
  if (any(greaterThan(abs(p), vec2(1.0)))) return 0.0;
  float blur = pow(1.0 - opening, 1.5);
  vec2 curl = vec2(sin(p.y * 21.0 + p.x * 5.0), cos(p.x * 20.0 - p.y * 6.0));
  vec2 pulled = uv + box.zw * blur * (0.125 * curl + 0.38 * p);
  vec2 haze = box.zw * blur * vec2(0.055, 0.08);
  float plume = glyphAt(pulled) * 0.38
    + (glyphAt(pulled + haze) + glyphAt(pulled - haze)) * 0.23
    + (glyphAt(pulled + haze.yx * vec2(-1, 1)) + glyphAt(pulled - haze.yx * vec2(-1, 1))) * 0.08;
  vec2 vapor = p + 0.024 * curl;
  float cloud = exp(-dot(vapor, vapor) * 24.0) * (0.63 + 0.19 * sin(dot(p, curl) * 11.0));
  return mix(cloud, 0.83 * plume + cloud * blur * 0.3, smoothstep(0.05, 0.58, opening));
}

void main() {
  float target = glyphAt(uv);
  if (dt >= 1.0) {
    result = vec4(target, 0, 0, 1);
    return;
  }
  vec2 source = backtrace(velocity);
  vec3 ink = texture(dye, source).rgb;
  vec2 horizontal = vec2(pixel.x, 0.0);
  vec2 vertical = vec2(0.0, pixel.y);
  vec3 neighbors = texture(dye, source + horizontal).rgb
                 + texture(dye, source - horizontal).rgb
                 + texture(dye, source + vertical).rgb
                 + texture(dye, source - vertical).rgb;
  ink = mix(ink, neighbors * 0.25, diffusion);
  // Red and gray washes evaporate. The first channel keeps the glyph's memory.
  ink.gb *= exp(-dt * vec2(1.24, 1.6));
  if (opening < 1.0) {
    float wash = openingWash(openingBoxes[0]);
    if (openingCount > 1) wash = max(wash, openingWash(openingBoxes[1]));
    ink.r = mix(wash, target, smoothstep(0.25, 1.0, opening));
  } else {
    ink.r = mix(ink.r, target, recovery);
  }
  for (int i = 0; i < count; ++i) {
    vec2 p = (uv - strokes[i].xy) * aspect / deposits[i].z;
    float shape = dot(p, p) * (1.0 + 0.15 * sin(p.x * 5.0 + p.y * 4.0));
    ink.gb += exp(-shape) * deposits[i].xy;
  }
  result = vec4(ink, 1);
}`

const displayShader = maskShader + `
uniform sampler2D dye;
uniform float outline;
uniform float originalOpacity;
uniform bool settled;
uniform bool dark;
void main() {
  vec3 ink = texture(dye, uv).rgb;
  float original = glyphAt(uv);
  float glyph = settled ? original : max(ink.r, outline * original);
  float gray = 1.0 - exp(-max(ink.g - 0.012, 0.0) * 1.65);
  float black = 1.0 - (1.0 - (1.0 - originalOpacity) * clamp(glyph, 0.0, 1.0)) * (1.0 - gray);
  float drop = 1.0 - exp(-max(ink.b - 0.012, 0.0) * 1.7);
  if (settled) { black = original * (1.0 - originalOpacity); drop = 0.0; }
  // Premultiplied ink, composited onto the site's own paper by the browser.
  float pigment = dark ? 0.84 : 0.12;
  float dropPigment = dark ? 0.66 : 0.27;
  float alpha = black * (1.0 - drop) + drop;
  result = vec4(vec3(pigment * black * (1.0 - drop) + dropPigment * drop), alpha);
}`

function createProgram(gl, source) {
  function compile(type, code) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    return shader
  }

  const vs = compile(gl.VERTEX_SHADER, vertex)
  const fs = compile(gl.FRAGMENT_SHADER, fragment + source)
  const program = gl.createProgram()
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))

  const uniforms = {}
  for (let index = 0; index < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); index++) {
    const { name } = gl.getActiveUniform(program, index)
    uniforms[name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, name)
  }
  return { program, uniforms }
}

function texture(gl) {
  const image = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, image)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return image
}

function field(gl, width, height, format, channels) {
  const targets = [0, 1].map(() => {
    const image = texture(gl)
    gl.texImage2D(gl.TEXTURE_2D, 0, format, width, height, 0, channels, gl.HALF_FLOAT, null)
    const buffer = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, image, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Ink framebuffer unavailable')
    return { image, buffer, width, height }
  })
  return {
    get read() { return targets[0].image },
    get write() { return targets[1] },
    swap() { targets.reverse() },
    clear() {
      for (const target of targets) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.buffer)
        gl.clear(gl.COLOR_BUFFER_BIT)
      }
    },
    dispose() {
      for (const { image, buffer } of targets) {
        gl.deleteTexture(image)
        gl.deleteFramebuffer(buffer)
      }
    },
  }
}

function resolution(width, height, shortEdge) {
  const scale = shortEdge / Math.min(width, height)
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))]
}

function relativeBox(area, element) {
  const bounds = element.getBoundingClientRect()
  return [(bounds.left - area.left) / area.width, (area.bottom - bounds.bottom) / area.height,
    bounds.width / area.width, bounds.height / area.height]
}

function setup(surface, onUnavailable, original) {
  const canvas = document.createElement('canvas')
  canvas.className = 'ink-fluid'
  canvas.setAttribute('aria-hidden', 'true')
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, depth: false, antialias: false })
  if (!gl) return null
  const release = () => {
    if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  if (!gl.getExtension('EXT_color_buffer_float')) {
    release()
    return null
  }

  const events = new AbortController()
  const { signal } = events
  let resizeObserver
  let frame = 0
  function dispose() {
    events.abort()
    cancelAnimationFrame(frame)
    resizeObserver?.disconnect()
    surface.classList.remove('ink-fluid-active')
    original?.style.removeProperty('--original-ink-opacity')
    canvas.remove()
    release()
  }
  function fail() {
    dispose()
    onUnavailable()
  }

  try {
    const velocity = createProgram(gl, velocityShader)
    const dye = createProgram(gl, dyeShader)
    const display = createProgram(gl, displayShader)
    const mask = texture(gl)
    let flow, ink, source, openingElements
    let aspect = [1, 1]
    let box = [0, 0, 1, 1]
    let openingBoxes = []
    let openingUniform = []
    let dark = false
    let started = false
    let opening = 0
    let idleIndex = 0
    let still = 0
    let last = 0
    let stroke = null
    let down = null
    let previous = null
    const idleTimes = [1.55, 2.14]
    const strokes = new Float32Array(20)
    const deposits = new Float32Array(15)

    function draw(target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.buffer ?? null)
      gl.viewport(0, 0, target?.width ?? canvas.width, target?.height ?? canvas.height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    function bind(location, image, unit) {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, image)
      gl.uniform1i(location, unit)
    }

    function geometry() {
      if (!source) return
      const area = surface.getBoundingClientRect()
      const glyph = source.getBoundingClientRect()
      if (!area.width || !area.height || !glyph.width || !glyph.height) return
      const short = Math.min(area.width, area.height)
      aspect = [area.width / short, area.height / short]
      box = relativeBox(area, source)
      openingBoxes = openingElements.map(element => relativeBox(area, element))
      openingUniform = openingBoxes.flat()
      const narrow = coarsePointer.matches || innerWidth <= 600
      const longest = Math.min(narrow ? 360 : 720, Math.max(area.width, area.height) * (narrow ? 1 : 1.15))
      const dyeSize = resolution(area.width, area.height, longest / Math.max(...aspect))
      if (flow && canvas.width === dyeSize[0] && canvas.height === dyeSize[1]) return
      canvas.width = dyeSize[0]
      canvas.height = dyeSize[1]
      flow?.dispose()
      ink?.dispose()
      flow = field(gl, ...resolution(area.width, area.height, narrow ? 96 : SIM_RES), gl.RG16F, gl.RG)
      ink = field(gl, ...dyeSize, gl.RGBA16F, gl.RGBA)
    }

    function show(settled = false) {
      const opacity = original ? Math.min(1, Math.max(0, (still - SHARPEN_AT) / SHARPEN_SECONDS)) : 0
      original?.style.setProperty('--original-ink-opacity', String(opacity))
      const { program, uniforms } = display
      gl.useProgram(program)
      bind(uniforms.dye, ink.read, 0)
      bind(uniforms.mask, mask, 1)
      gl.uniform4fv(uniforms.maskBox, box)
      gl.uniform1f(uniforms.outline, (openingBoxes.length > 1 ? 0.52 : 0.29) * Math.min(opening / INTRO_SECONDS, 1))
      gl.uniform1f(uniforms.originalOpacity, opacity)
      gl.uniform1i(uniforms.dark, dark)
      gl.uniform1i(uniforms.settled, settled)
      draw(null)
    }

    function advance(dt, count, elapsed = dt) {
      const use = pass => {
        const { program, uniforms } = pass
        gl.useProgram(program)
        bind(uniforms.velocity, flow.read, 0)
        gl.uniform4fv(uniforms.strokes, strokes)
        gl.uniform3fv(uniforms.deposits, deposits)
        gl.uniform2fv(uniforms.aspect, aspect)
        gl.uniform1i(uniforms.count, count)
        gl.uniform1f(uniforms.dt, dt)
        return uniforms
      }
      use(velocity)
      draw(flow.write)
      flow.swap()
      const uniforms = use(dye)
      bind(uniforms.dye, ink.read, 1)
      bind(uniforms.mask, mask, 2)
      gl.uniform2f(uniforms.pixel, 1 / canvas.width, 1 / canvas.height)
      gl.uniform4fv(uniforms.maskBox, box)
      gl.uniform4fv(uniforms.openingBoxes, openingUniform)
      gl.uniform1i(uniforms.openingCount, openingBoxes.length)
      gl.uniform1f(uniforms.opening, Math.min(opening / INTRO_SECONDS, 1))
      gl.uniform1f(uniforms.recovery, 1 - Math.exp(-RECOVERY_RATE * elapsed))
      gl.uniform1f(uniforms.diffusion, Math.min(dt * 9, 0.32) * Math.exp(-2.2 * still))
      draw(ink.write)
      ink.swap()
    }

    function wake() {
      if (started && !document.hidden && !frame && !signal.aborted) frame = requestAnimationFrame(tick)
    }

    function tick(now) {
      frame = 0
      const elapsed = last ? (now - last) / 1000 : 1 / 60
      const dt = Math.min(elapsed, 0.045)
      last = now
      opening += elapsed
      still += elapsed
      let count = 0
      function deposit(x, y, vx, vy, amount, drop, radius) {
        strokes.set([x, y, vx, vy], count * 4)
        deposits.set([amount, drop, radius], count * 3)
        count++
      }

      if (idleIndex < idleTimes.length && opening >= idleTimes[idleIndex]) {
        const side = idleIndex++ === 0 ? 1 : -1
        const [x, y, width, height] = openingBoxes[0]
        deposit(x + width * (0.5 - side * 0.28), y + height * (0.5 + side * 0.23),
          side * 0.34, -side * 0.15, 0.19, 0, 0.035)
      }
      if (stroke) {
        const { x, y, dx, dy } = stroke
        const distance = Math.hypot(dx, dy)
        const steps = Math.min(3, Math.max(1, Math.ceil(distance / 0.038)))
        const force = Math.min(15, 0.68 / distance) / Math.sqrt(steps)
        const wash = openingBoxes.length > 1 ? 0.72 : 1
        const shade = wash * Math.min(1, distance / 0.02) * (0.11 + 0.14 * Math.random()) / Math.sqrt(steps)
        for (let step = 0; step < steps; step++) {
          const offset = (steps - step - 1) / steps
          deposit(x - dx * offset / aspect[0], y - dy * offset / aspect[1],
            dx * force, dy * force, shade, 0, 0.027)
        }
        stroke = null
      }
      if (down) {
        const smallDrop = Math.random() < 0.1
        deposit(down.x, down.y, 0.13, 0.26, smallDrop ? 0 : 1.25, smallDrop ? 1.4 : 0, smallDrop ? 0.011 : 0.025)
        down = null
      }
      if (count) still = 0

      if (still >= SETTLE_SECONDS && opening >= idleTimes.at(-1)) {
        // Keep a sharp, static copy after the wash evaporates. Start the next
        // stroke with that same silhouette in the dye field.
        flow.clear()
        advance(1, 0)
        show(true)
        last = 0
        return
      }
      advance(dt, count, elapsed)
      show()
      wake()
    }

    function refresh() {
      try {
        geometry()
        if (!flow || !started) return
        if (!frame && still >= SETTLE_SECONDS) {
          advance(1, 0)
          show(true)
        } else {
          wake()
        }
      } catch { fail() }
    }

    function setMask(image, element, useDark = false, regions = [element]) {
      try {
        source = element
        openingElements = regions
        dark = useDark
        geometry()
        if (!flow) return
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, mask)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
        ink.clear()
        flow.clear()
        opening = idleIndex = still = last = 0
        previous = stroke = down = null
        started = true
        advance(0, 0)
        show()
        surface.classList.add('ink-fluid-active')
        wake()
      } catch { fail() }
    }

    function point(event) {
      if (!started || opening < INTRO_SECONDS || event.shiftKey || document.hidden) return null
      const rect = surface.getBoundingClientRect()
      return { x: (event.clientX - rect.left) / rect.width,
        y: (rect.bottom - event.clientY) / rect.height, id: event.pointerId }
    }
    surface.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' && !event.buttons) return
      const next = point(event)
      if (next && previous?.id === next.id) {
        const dx = (next.x - previous.x) * aspect[0]
        const dy = (next.y - previous.y) * aspect[1]
        const distance = Math.hypot(dx, dy)
        if (distance > 0.001 && distance < 0.28) {
          stroke = { ...next, dx: dx + (stroke?.dx ?? 0), dy: dy + (stroke?.dy ?? 0) }
          wake()
        }
      }
      previous = next
    }, { signal, passive: true })
    surface.addEventListener('pointerdown', event => {
      if (event.button !== 0) return
      previous = point(event)
      down = previous
      if (down) wake()
    }, { signal, passive: true })
    for (const type of ['pointercancel', 'pointerleave', 'pointerup']) {
      surface.addEventListener(type, () => { previous = null }, { signal })
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(frame)
        frame = last = 0
        previous = stroke = down = null
      } else {
        wake()
      }
    }, { signal })
    motion.addEventListener('change', () => { if (motion.matches) fail() }, { signal })
    canvas.addEventListener('webglcontextlost', fail, { signal })
    resizeObserver = new ResizeObserver(refresh)
    resizeObserver.observe(surface)
    surface.append(canvas)
    return { dispose, refresh, setMask }
  } catch {
    fail()
    return null
  }
}

/** Mount one disposable fluid layer. The caller keeps its original image or SVG as fallback. */
export function createInkFluid(surface, onUnavailable = () => {}, original = undefined) {
  if (motion.matches) return null
  return setup(surface, onUnavailable, original)
}
