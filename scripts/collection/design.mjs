// Each design shares a tested interface, a shape and a feel with its base.
// The two sets of inks, editable Studio effects and illustrations are independent.
export function design(name, about, base, appearance, dark, light, effects, illustration, raise = false) {
  const id = 't3-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return {
    id, name, about, base: 't3-' + base, appearance, dark, light,
    effects, illustration, raise,
  }
}
