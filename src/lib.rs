#![deny(clippy::all)]

// The meme_generator bridge builds on all supported native targets
// (Linux, macOS, Windows). meme_generator and rusqlite use vendored/bundled
// native libraries, so no system toolchain beyond the Rust target is required.
mod full_impl;

pub use full_impl::*;
