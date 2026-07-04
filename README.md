# WhCatMeme

[![CI](https://github.com/ixbaicn/WhCatMeme/actions/workflows/CI.yml/badge.svg)](https://github.com/ixbaicn/WhCatMeme/actions/workflows/CI.yml)

A production-focused Node native addon built with `napi-rs`, powered by Rust `meme_generator`.

## Highlights

- Full meme-generator bridge for Node.js (JS/TS friendly)
- Dynamic meme key mapping (500+ built-in templates + extensible)
- Per-meme enable/disable with SQLite persistence
- Preflight validation before generation
- Structured resource status checks
- Standardized machine-readable error codes
- Panic-safe Rust bridge to protect Node process stability

## Supported Platforms

The native bridge builds on Linux, macOS and Windows. `meme_generator` and
`rusqlite` are statically linked (`vendored` / `bundled`), and FreeType is
embedded via the `embed-freetype` feature, so the prebuilt binaries do not
need a system graphics stack to run (fontconfig is the only runtime lib).

| Platform | Status | Prebuilt binary |
| --- | --- | --- |
| Windows x64 (`win32-x64-msvc`) | ✅ Full support | `WhCatMeme.win32-x64-msvc.node` |
| macOS Intel (`darwin-x64`) | ✅ Full support | `WhCatMeme.darwin-x64.node` |
| macOS Apple Silicon (`darwin-arm64`) | ✅ Full support | `WhCatMeme.darwin-arm64.node` |
| Linux x64 glibc (`linux-x64-gnu`) | ✅ Full support | `WhCatMeme.linux-x64-gnu.node` |
| Linux ARM64 glibc (`linux-arm64-gnu`) | ✅ Full support | `WhCatMeme.linux-arm64-gnu.node` |
| Linux musl / Android / FreeBSD / WASI | ❌ Not built | — |

> musl (Alpine) is not supported because the underlying `skia` crate is
> compiled from source and its musl build is not verified upstream.

If you need an additional target, please open an issue.

## Prerequisites

The addon ships prebuilt binaries, so **you do not need Rust to use it**. You
do, however, need the meme assets (fonts + images) that `meme_generator`
expects at runtime:

1. **Fonts** — `meme_generator` renders text, so at least one CJK font and a
   Latin font must be present. On a clean system run the resource check (see
   below) or pre-place fonts under `MEME_HOME/fonts`.
2. **Template images** — some templates ship placeholder assets; missing ones
   surface as `RESOURCE_MISSING` from `getResourceStatus()`.

Set `MEME_HOME` to control where the engine looks for resources and where the
state SQLite lives (defaults to a platform cache dir).

```bash
# On first run / deploy, provision resources:
node -e "require('./index').checkResources()"   # or checkResourcesInBackground()
```

## Build From Source

Only needed on supported platforms if you want to rebuild the native binding.

```bash
git clone https://github.com/ixbaicn/WhCatMeme.git
cd WhCatMeme
yarn install
yarn build
```

After build, use the local `index.js`/`index.d.ts` entry to consume the addon.

## Quick Start

```ts
import { readFileSync, writeFileSync } from 'node:fs'
import { MemeGenerator } from './index'

const meme = new MemeGenerator({
  dbPath: './data/whcatmeme.sqlite',
  maxTextLength: 512,
})

const payload = {
  key: 'petpet',
  images: [{ data: readFileSync('./avatar.png') }],
  texts: ['hello'],
  options: { circle: true },
}

const preflight = meme.validateGeneratePayload(payload)
if (!preflight.ok) {
  console.error(preflight.issues)
  process.exit(1)
}

const result = meme.generateMemeDetailed(payload)
writeFileSync('./out.gif', result.buffer)
console.log(result.mime, result.usedImages, result.usedTexts)
```

## Documentation

- Full API (English): [API_EN.md](./API_EN.md)
- 完整 API（中文）: [API_ZH.md](./API_ZH.md)
- 中文说明文档: [README.zh-CN.md](./README.zh-CN.md)

## Core APIs

- `validateGeneratePayload(payload)`
- `generateMeme(payload)` / `generateMemeDetailed(payload)`
- `generateMemePreview(key, options?)`
- `getResourceStatus(key?)`
- `generateRandom(payload?)`
- `setMemeEnabled(key, enabled)` / `isMemeEnabled(key)`

## Local Development

Requirements:

- Rust toolchain (stable)
- Node.js (LTS recommended)
- Yarn or npm

Build:

```bash
yarn
yarn build
```

Type check Rust side:

```bash
cargo check
```

## Notes

- This project prioritizes runtime safety in mixed Node/Rust process model.
- Input validation is strict by design to reduce integration risk.
- Prebuilt binaries remove Rust compile requirements, but image/font assets
  are **not** bundled by default. Call `checkResources()` /
  `checkResourcesInBackground()` at startup, or pre-provision assets under
  `MEME_HOME` (fonts are required for any text rendering).

## Acknowledgements

Special thanks to [`meme_generator`](https://github.com/MemeCrafters/meme-generator-rs), the core meme generation engine used by this project.

## Support

If this project helps you, please consider giving it a Star.
