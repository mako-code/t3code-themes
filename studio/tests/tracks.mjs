// Check the animated foreground against the actual cable, rail or track behind
// it. Run from the repository root with node studio/tests/tracks.mjs.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'

const cases = [
  ['alpenglow', 'M0 306Q540', 1],
  ['high-score', 'M33 511V133', 1],
  ['marble-run', 'M67 76H776', 4],
  ['pacific-line'],
]

function measureTrain() {
  const rail = document.querySelector('#scene rect[y="506"]').getBoundingClientRect()
  const animation = document.querySelector('#foreground animate[attributeName=x]')
  const ride = animation.parentElement
  const train = ride.lastElementChild
  const bounds = train.getBBox()
  const start = parseFloat(animation.getAttribute('begin'))
  const duration = parseFloat(animation.getAttribute('dur'))
  ride.pauseAnimations()
  let worst = 0, samples = 0
  for (let step = 0; step <= 96; step++) {
    const time = step * duration / 96
    ride.setCurrentTime(time)
    const m = train.getScreenCTM()
    if (Math.abs(m.a - m.d) > .001) throw Error('Distorted train carriages')
    const wheels = new DOMPoint(0, bounds.y + bounds.height).matrixTransform(m)
    const centre = new DOMPoint(0, 0).matrixTransform(ride.getScreenCTM())
    // The full train leaves the screen before the next crossing.
    const phase = ((time - start) / duration) % 1
    const x = rail.left + rail.width * (-.31 + 1.62 * phase)
    worst = Math.max(worst, Math.hypot(x - centre.x, wheels.y - rail.top))
    samples++
  }
  return { samples, worst }
}
function measure({ cable, path, count }) {
  const subjects = [...document.querySelectorAll('#foreground animate[data-track][attributeName=x]')]
  if (subjects.length !== count) throw Error('Expected ' + count + ' subjects on the track')
  const rail = document.querySelector(`#scene path[d^="${path}"]`)
  const matrix = rail.getScreenCTM(), length = rail.getTotalLength()
  let samples = 0, worst = 0
  for (const animation of subjects) {
    // Each nested SVG has its own clock. Seeking the outermost SVG would
    // leave the subject moving in real time.
    const viewport = animation.parentElement
    viewport.pauseAnimations()
    const duration = parseFloat(animation.getAttribute('dur'))
    const begin = parseFloat(animation.getAttribute('begin'))
    for (let step = 0; step <= 96; step++) {
      const time = step * duration / 96
      viewport.setCurrentTime(time)
      const phase = ((time - begin) / duration) % 1
      // The gondola turns around at the end of its cable.
      const distance = cable ? 1 - Math.abs(phase * 2 - 1) : phase
      const expected = rail.getPointAtLength(distance * length).matrixTransform(matrix)
      const actual = new DOMPoint(0, 0).matrixTransform(viewport.getScreenCTM())
      worst = Math.max(worst, Math.hypot(expected.x - actual.x, expected.y - actual.y))
      samples++
    }
  }
  return { samples, worst }
}

let samples = 0, worst = 0
for (const engine of [chromium, webkit]) {
  if (process.env.STUDIO_ENGINE && engine.name() !== process.env.STUDIO_ENGINE) continue
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({ offline: true })
    for (const [name, path, count] of cases) {
      const { css } = JSON.parse(readFileSync(new URL(`../../themes/t3-${name}.json`, import.meta.url)))
      for (const i of [0, 1]) {
        const get = key => decodeURIComponent(
          [...css.matchAll(new RegExp('--sx-' + key + ':url\\("data:image/svg\\+xml,([^"]+)"', 'g'))][i][1],
        )
        const sizes = [[948, 710], [390, 720]]
        if (name === 'pacific-line') sizes.push([1440, 320])
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height })
          await page.setContent(
            `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
            <style>body{margin:0}div{position:absolute;inset:0}</style>
            <div id="scene">${get('art')}</div><div id="foreground">${get('actor')}</div>`,
          )
          const result = name === 'pacific-line' ? await page.evaluate(measureTrain) :
            await page.evaluate(measure, { cable: name === 'alpenglow', path, count })
          assert.ok(result.worst < 2, `${engine.name()} ${name} drifted ${result.worst}px at ${width}px${i ? ' light' : ' dark'}`)
          samples += result.samples
          worst = Math.max(worst, result.worst)
        }
      }
    }
  } finally {
    await browser.close()
  }
}
assert.ok(samples)
console.log(samples, 'positions checked, maximum deviation', worst.toFixed(2), 'CSS pixels')
