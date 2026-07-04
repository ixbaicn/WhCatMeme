# WhCatMeme

[![CI](https://github.com/ixbaicn/WhCatMeme/actions/workflows/CI.yml/badge.svg)](https://github.com/ixbaicn/WhCatMeme/actions/workflows/CI.yml)

`WhCatMeme` 是一个面向生产的 Node 原生扩展，基于 `napi-rs` 构建，底层引擎为 Rust `meme_generator`。

## 项目特性

- 完整映射 meme-generator 到 Node.js（JS/TS 友好）
- 动态 meme key 映射（500+ 内置模板，可扩展）
- 每个 meme 可独立启用/禁用（SQLite 持久化）
- 生成前预检（避免靠异常试探）
- 资源可用性状态查询
- 机器可读错误码标准化
- Rust `panic` 隔离，保护 Node 进程稳定性

## 支持平台

原生桥在 Linux、macOS、Windows 上均可构建。`meme_generator` 与 `rusqlite` 通过
`vendored` / `bundled` 静态链接，因此运行预编译二进制无需额外安装系统库。

| 平台 | 状态 | 预编译二进制 |
| --- | --- | --- |
| Windows x64（`win32-x64-msvc`） | ✅ 完整支持 | `WhCatMeme.win32-x64-msvc.node` |
| macOS Intel（`darwin-x64`） | ✅ 完整支持 | `WhCatMeme.darwin-x64.node` |
| macOS Apple Silicon（`darwin-arm64`） | ✅ 完整支持 | `WhCatMeme.darwin-arm64.node` |
| Linux x64 glibc（`linux-x64-gnu`） | ✅ 完整支持 | `WhCatMeme.linux-x64-gnu.node` |
| Linux x64 musl（`linux-x64-musl`） | ✅ 完整支持 | `WhCatMeme.linux-x64-musl.node` |
| Linux ARM64 glibc（`linux-arm64-gnu`） | ✅ 完整支持 | `WhCatMeme.linux-arm64-gnu.node` |
| Linux ARM64 musl（`linux-arm64-musl`） | ✅ 完整支持 | `WhCatMeme.linux-arm64-musl.node` |
| Android / FreeBSD / WASI | ❌ 未构建 | — |

如需其他目标，请提 issue。

## 前置条件

扩展附带预编译二进制，**使用时无需 Rust**。但运行时仍需要 `meme_generator`
所需的素材资源（字体 + 图片）：

1. **字体**：`meme_generator` 需要渲染文字，至少需要一款中日韩字体和一款西文字体。
   全新系统上请先运行资源检查（见下），或将字体预置到 `MEME_HOME/fonts`。
2. **模板图片**：部分模板自带占位素材，缺失时 `getResourceStatus()` 会返回
   `RESOURCE_MISSING`。

通过 `MEME_HOME` 环境变量控制引擎查找资源的根目录及状态 SQLite 的位置
（默认为平台缓存目录）。

```bash
# 首次运行 / 部署时预置资源：
node -e "require('./index').checkResources()"   # 或 checkResourcesInBackground()
```

## 从源码构建

仅在已支持平台上、需要重新构建原生绑定时才需要。

```bash
git clone https://github.com/ixbaicn/WhCatMeme.git
cd WhCatMeme
yarn install
yarn build
```

构建完成后，可直接通过本地 `index.js` / `index.d.ts` 入口使用扩展。

## 快速开始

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
  texts: ['你好'],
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

## 文档

- API 文档（英文）: [API_EN.md](./API_EN.md)
- API 文档（中文）: [API_ZH.md](./API_ZH.md)
- README（English）: [README.md](./README.md)

## 核心接口

- `validateGeneratePayload(payload)`
- `generateMeme(payload)` / `generateMemeDetailed(payload)`
- `generateMemePreview(key, options?)`
- `getResourceStatus(key?)`
- `generateRandom(payload?)`
- `setMemeEnabled(key, enabled)` / `isMemeEnabled(key)`

## 本地开发

环境要求：

- Rust stable
- Node.js（建议 LTS）
- Yarn 或 npm

构建：

```bash
yarn
yarn build
```

Rust 编译检查：

```bash
cargo check
```

## 说明

- 本项目优先保证 Node + Rust 同进程场景下的稳定性。
- 输入校验默认较严格，用于降低业务接入风险。
- 预编译二进制可免去 Rust 编译，但默认**不**内置图片/字体素材。
  建议在启动时调用 `checkResources()` 或 `checkResourcesInBackground()`，
  或在部署阶段预置 `MEME_HOME` 资源目录（任何文字渲染都需要字体）。

## 鸣谢

特别鸣谢 [`meme_generator`](https://github.com/MemeCrafters/meme-generator-rs)，本项目的核心表情包生成引擎。

## 支持项目

如果这个项目对你有帮助，欢迎点一个 Star 支持。
