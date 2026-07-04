import test from 'ava'

import { MemeGenerator } from '../index'

// The full meme_generator bridge is only compiled on Windows x64 and macOS
// (x86_64 + aarch64). On every other platform (e.g. Linux runners in a forked
// CI) `MemeGenerator` is not exported, so these tests are skipped there rather
// than failing.
const isSupportedPlatform =
  process.platform === 'win32' ||
  process.platform === 'darwin'

const maybeTest = isSupportedPlatform ? test : test.skip

maybeTest('MemeGenerator is exported on supported platforms', (t) => {
  t.truthy(typeof MemeGenerator === 'function')
})

maybeTest('metadata APIs return sane values', (t) => {
  const meme = new MemeGenerator()
  // version is the underlying meme_generator version string, e.g. "0.2.x"
  t.is(typeof meme.version(), 'string')
  t.not(meme.version().trim(), '')

  t.is(typeof meme.memeHome(), 'string')
  t.not(meme.memeHome().trim(), '')

  t.is(typeof meme.stateDbPath(), 'string')
  t.not(meme.stateDbPath().trim(), '')

  // config.toml is a TOML document; reading it should never throw here.
  t.is(typeof meme.readConfigFile(), 'string')
})

maybeTest('enable/disable state round-trips and persists', (t) => {
  const meme = new MemeGenerator()
  // Find any real key so the test does not depend on a specific template.
  const keys = meme.getMemeKeys(true)
  t.true(keys.length > 0, 'expected built-in meme templates to be available')

  const key = keys[0]
  const before = meme.isMemeEnabled(key)

  meme.setMemeEnabled(key, !before)
  t.is(meme.isMemeEnabled(key), !before)

  // restore
  meme.setMemeEnabled(key, before)
  t.is(meme.isMemeEnabled(key), before)

  // unknown key must throw
  t.throws(() => meme.setMemeEnabled('this_key_does_not_exist_xyz', true))
})

maybeTest('validateGeneratePayload rejects unknown keys cleanly', (t) => {
  const meme = new MemeGenerator()
  const result = meme.validateGeneratePayload({
    key: 'this_key_does_not_exist_xyz',
    images: [{ data: Buffer.from([0]) }],
    texts: ['hi'],
    options: {},
  })
  t.false(result.ok)
  t.true(
    result.issues.some((i) => i.code === 'MEME_NOT_FOUND'),
    'expected a MEME_NOT_FOUND issue',
  )
})

maybeTest('generateRandom returns a result with a buffer (or fallback)', (t) => {
  const meme = new MemeGenerator()
  const result = meme.generateRandom({
    filters: { fallbackPreview: true },
  })
  t.is(typeof result.key, 'string')
  t.true(result.buffer.length > 0)
  t.is(typeof result.mime, 'string')
  t.is(typeof result.fallback, 'boolean')
})

test('unsupported keys are sanitized (validation surfaces INVALID_PAYLOAD)', (t) => {
  if (!isSupportedPlatform) {
    t.pass()
    return
  }
  const meme = new MemeGenerator()
  // illegal characters in the key fail format validation before lookup
  const result = meme.validateGeneratePayload({
    key: 'bad key with spaces',
    images: [],
    texts: [],
    options: {},
  })
  t.false(result.ok)
  t.true(
    result.issues.some((i) => i.code === 'INVALID_PAYLOAD'),
    'expected an INVALID_PAYLOAD issue',
  )
})
