import test from 'node:test'
import assert from 'node:assert/strict'
import { parseGenres, genreFamily, genreDistribution } from './genres.js'

test('parseGenres splits, trims, lowercases and removes duplicates', () => {
  assert.deepEqual(parseGenres(' Art Rock, rap ,,rap'), ['art rock', 'rap'])
})

test('parseGenres returns no tags for missing values', () => {
  for (const value of ['', '  ', null, undefined]) assert.deepEqual(parseGenres(value), [])
})

test('genreFamily puts tags that mix two genres in the intended family', () => {
  const expected = {
    'jazz rap': 'Hip Hop',
    'rap metal': 'Metal',
    'rap rock': 'Rock',
    'lovers rock': 'Reggae',
    'reggaeton': 'Latin',
    'trap latino': 'Latin',
    'corridos tumbados': 'Latin',
    'música mexicana': 'Latin',
    'country rock': 'Country & Folk',
    'newgrass': 'Country & Folk',
    'blues rock': 'Rock',
    'soul blues': 'Blues',
    'g-funk': 'Hip Hop',
    'jazz funk': 'Jazz',
    'hard bop': 'Jazz',
    'pop punk': 'Rock',
    'pop soul': 'Soul & R&B',
    'indie soul': 'Soul & R&B',
    'indie': 'Rock',
    'hyperpop': 'Pop',
    'musicals': 'Other',
  }
  for (const [tag, family] of Object.entries(expected)) assert.equal(genreFamily(tag), family, tag)
})

test('genreDistribution counts an album once per family and skips untagged albums', () => {
  const { families, tagged, total } = genreDistribution([
    { genres: 'art rock, hard rock' },
    { genres: 'hard rock, rap' },
    { genres: 'christmas' },
    { genres: 'musicals' },
    { genres: 'ballet' },
    { genres: '' },
    {},
  ])
  assert.equal(tagged, 5)
  assert.equal(total, 7)
  // "Other" is the largest here but still goes last
  assert.deepEqual(families.map(f => [f.family, f.count, f.percent]), [
    ['Rock', 2, 40], ['Hip Hop', 1, 20], ['Other', 3, 60],
  ])
  assert.deepEqual(families[0].topTags, [{ tag: 'hard rock', count: 2 }, { tag: 'art rock', count: 1 }])
})

test('genreDistribution handles an empty list', () => {
  assert.deepEqual(genreDistribution([]), { families: [], tagged: 0, total: 0 })
})
