// The only URL that may leave this module is built from the public artwork list.
export function readLink(search, vocabulary, catalog) {
  if (!search || search.length > 2048) return null
  const params = new URLSearchParams(search)
  const one = key => {
    const values = params.getAll(key)
    return values.length === 1 ? values[0] : null
  }
  for (const key of ['source', 'v']) {
    if (params.has(key) && one(key) !== vocabulary[key]) return null
  }
  const lookup = key => {
    const value = one(key)
    return value && Object.hasOwn(vocabulary[key], value) ? vocabulary[key][value] : undefined
  }
  const options = {}, locks = {}
  const world = catalog.world.findIndex(w => w.en === lookup('theme'))
  if (world >= 0) options.world = world
  for (const [field, key] of Object.entries({style:'style', light:'light', mood:'mood', palette:'color', composition:'frame'})) {
    const value = lookup(field)
    if (value) locks[key] = value
  }
  for (const [field, key] of [['fantasy','fantasy'], ['realism','real']]) {
    const value = one(field)
    if (vocabulary[field].includes(value)) options[key] = Number(value)
  }
  if (lookup('aspect')) options.format = lookup('aspect')
  const slug = vocabulary.ref.find(id => {
    const path = '/obra/' + id + '/'
    return [id, path, 'https://noctilva.com' + path].includes(one('ref'))
  })
  if (!slug && !Object.keys(options).length && !Object.keys(locks).length && !one('source')) return null
  options.world ??= 0
  const tag = catalog.world[options.world].tag
  const [range] = catalog.rules[tag] || catalog.rules.default
  if (!catalog.light.slice(...range).includes(locks.light)) delete locks.light
  options.locks = locks
  return {options, href: slug ? 'https://noctilva.com/obra/' + slug + '/' : null}
}
