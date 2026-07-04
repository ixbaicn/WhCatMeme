#![deny(clippy::all)]

// The full meme-generator bridge is only compiled on platforms where the
// underlying `meme_generator` / `rusqlite` native dependencies are linked:
// Windows x64 and macOS (x86_64 + aarch64). See `Cargo.toml` for the matching
// target-specific dependency block.
#[cfg(any(
  all(target_os = "windows", target_arch = "x86_64"),
  all(
    target_os = "macos",
    any(target_arch = "x86_64", target_arch = "aarch64")
  )
))]
mod full_impl;

#[cfg(any(
  all(target_os = "windows", target_arch = "x86_64"),
  all(
    target_os = "macos",
    any(target_arch = "x86_64", target_arch = "aarch64")
  )
))]
pub use full_impl::*;
