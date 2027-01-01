/**
 * Spotify genre tags are very specific (150+ of them, e.g. "west coast hip hop"),
 * so the chart groups them into broad families.
 *
 * Each tag goes to the FIRST rule that matches, so order matters:
 * "jazz rap" must reach Hip Hop before Jazz, "lovers rock" Reggae before Rock.
 */
const FAMILY_RULES = [
  ['Latin',          /latin|reggaeton|español|salsa|merengue|bachata|cumbia|bossa nova|samba|corrido|sierreño|mexican/],
  ['Reggae',         /reggae|ragga|dancehall|lovers rock|\bska\b|\bdub\b/],
  ['Metal',          /metal/],
  ['Country & Folk', /country|folk|americana|grass\b|red dirt|singer-songwriter/],
  ['Rock',           /\brock\b|grunge|punk|psychedelic|jam band|\bemo\b|\baor\b|new wave|shoegaze|britpop/],
  ['Hip Hop',        /hip hop|\brap\b|\btrap\b|boom bap|g-funk|drill|grime/],
  ['Jazz',           /jazz|\bbop\b|bebop|swing|big band/],
  ['Blues',          /blues/],
  ['Soul & R&B',     /soul|r&b|motown|funk/],
  ['Electronic',     /electr|\bedm\b|house|\bidm\b|techno|trance|disco|big room|big beat|bass|chillwave|chillstep|vaporwave|dubstep|ambient|downtempo/],
  ['Pop',            /pop\b/],
  // Plain "indie" says little on its own; Spotify mostly uses it for indie rock.
  ['Rock',           /\bindie\b/],
]

export const OTHER_FAMILY = 'Other'

/** Split the comma-separated genres string from data.json into clean, unique tags. */
export function parseGenres(genres) {
  const tags = String(genres ?? '').split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
  return [...new Set(tags)]
}

/** Return the broad family for one Spotify genre tag. */
export function genreFamily(tag) {
  const match = FAMILY_RULES.find(([, pattern]) => pattern.test(tag))
  return match ? match[0] : OTHER_FAMILY
}

/**
 * Count albums per genre family.
 *
 * An album counts once in every family its tags touch, so counts can add up to
 * more than `tagged`. Percentages are a share of albums that have genre data.
 *
 * @returns {{ families: Array<{family, count, percent, topTags}>, tagged: number, total: number }}
 *          families are sorted largest first, with "Other" always last
 */
export function genreDistribution(albums) {
  const byFamily = new Map()
  let tagged = 0

  for (const album of albums) {
    const tags = parseGenres(album.genres)
    if (!tags.length) continue
    tagged += 1

    const albumFamilies = new Set()
    for (const tag of tags) {
      const family = genreFamily(tag)
      if (!byFamily.has(family)) byFamily.set(family, { count: 0, tags: new Map() })
      const entry = byFamily.get(family)
      entry.tags.set(tag, (entry.tags.get(tag) ?? 0) + 1)
      albumFamilies.add(family)
    }
    for (const family of albumFamilies) byFamily.get(family).count += 1
  }

  const families = [...byFamily]
    .map(([family, { count, tags }]) => ({
      family,
      count,
      percent: Math.round((count / tagged) * 100),
      topTags: [...tags]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 5)
        .map(([tag, tagCount]) => ({ tag, count: tagCount })),
    }))
    .sort((a, b) =>
      (a.family === OTHER_FAMILY) - (b.family === OTHER_FAMILY) ||
      b.count - a.count ||
      a.family.localeCompare(b.family)
    )

  return { families, tagged, total: albums.length }
}
