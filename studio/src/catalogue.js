import all from '../../themes.json'
import kit from '../parts.json'
import torii from '../../themes/t3-torii.json'
import alpenglow from '../../themes/t3-alpenglow.json'
import moonJelly from '../../themes/t3-moon-jelly.json'
import windCountry from '../../themes/t3-wind-country.json'
import mistral from '../../themes/t3-mistral.json'
import plain from '../../themes/t3-plain.json'

export { all, kit }
export const byId = new Map(all.map((t) => [t.id, t]))
const themes = new Map([
  ['t3-torii', torii],
  ['t3-alpenglow', alpenglow],
  ['t3-moon-jelly', moonJelly],
  ['t3-wind-country', windCountry],
  ['t3-mistral', mistral],
])
export const features = [...themes.keys()]
themes.set('t3-plain', plain)

const requests = new Map()
export const getTheme = (id) => themes.get(id)

export function requestTheme(id) {
  if (themes.has(id)) return Promise.resolve(themes.get(id))
  const item = byId.get(id)
  if (!item) return Promise.reject(Error('Unknown library theme.'))
  if (!requests.has(id)) {
    const request = fetch('../' + item.file + '?v=' + THEME_REVISION, { signal: AbortSignal.timeout(15000) })
      .then(async (response) => {
        if (!response.ok) throw Error()
        const theme = await response.json()
        if (theme.name !== item.name || !theme.colors || typeof theme.css !== 'string') throw Error()
        themes.set(id, theme)
        return theme
      })
      .catch(() => {
        throw Error(
          'Couldn’t load ' +
            item.name.replace(/^T3 Themes · /, '') +
            '. Check your connection and try again.',
        )
      })
      .finally(() => requests.delete(id))
    requests.set(id, request)
  }
  return requests.get(id)
}
function sources(state) {
  const ids = [state?.id, ...Object.values(state?.parts || {})]
  if (state?.originalId) ids.push(state.originalId)
  return ids
}
export const needsThemes = (state) => sources(state).some((id) => !themes.has(id))
export const ensureThemes = (state) => Promise.all(sources(state).map(requestTheme))
