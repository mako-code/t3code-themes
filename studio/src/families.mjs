// Shared by the library filters and the headless gallery renderer.
export const latest = new Set('Office Bindery Deco Panorama Bitmaps Diorama Fieldwork Glass Papercraft Screenprint'.split(' '))
export const pro = new Set(
  'Alloy Lucent Dialogue Keystroke Margin Duplex Optical Stillwater Drafting Diagnostics Office Bindery'.split(' '),
)
export const code = new Set([
  ...pro,
  ...'Workbench Nightshift Daybook Console Review Reading Unison Clarity Lowlight Manuscript Switchboard Changeset Monotype Sunroom Beacon Mineral'.split(' '),
])

const terms = {
  Office: 'work minimal',
  Bindery: 'book editorial print literary',
  Deco: 'art deco 2d geometric architecture sophisticated',
  Panorama: 'illustration 2d landscape travel',
  Bitmaps: 'pixel art 2d retro 8-bit 16-bit sprites',
  Diorama: '3d isometric miniature',
  Fieldwork: '2d animal nature illustration',
  Glass: '3d optical translucent iridescent',
  Papercraft: 'paper cutout illustration',
  Screenprint: '2d retro poster print',
  Pixel: 'pixel art 2d retro',
  Arcade: 'pixel art 2d retro',
  Postcards: '2d illustration travel',
}
export function searchTerms({ id, name, group, about }) {
  return [id, name, group, about, pro.has(group) ? 'professional developer' : '', terms[group]].join(' ')
}

// Show one of each new family before repeating one. Keep the full catalogue
// in its original order, including for next/previous navigation.
export function newReleases(themes) {
  const rows = []
  for (const group of latest) {
    const family = themes.filter(t => t.group === group)
    family.forEach((theme, i) => (rows[i] ??= []).push(theme))
  }
  return rows.flat()
}
