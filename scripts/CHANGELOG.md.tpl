---
title: Changelog
summary: |
  All notable changes to this project will be documented in this file.

  Format based on [Keep a Changelog]. This project follows [Semantic Versioning].
types:
  - name: Added
    match:
      - commit: "^feat(?:ures?)?(?:\\((.+?)\\))?(!)?\\s*:\\s*(.+)$"
  - Changed
    match:
      - commit: "^change(?:d)?(?:\\((.+?)\\))?(!)?\\s*:\\s*(.+)$"
  - Deprecated
  - Removed
  - Refactored
  - Features
  - Fixes
  - Performance
  - Security
  - Tests
  - Documentation
  - Build
  - CI
  - Chores
  - Breaking
references:
  - text: "Keep a Changelog"
    href: https://keepachangelog.com/en/1.0.0/
    title: "Keep a Changelog v1.0.0"
  - text: "Semantic Versioning"
    href: https://semver.org/spec/v2.0.0.html
    title: "Semantic Versioning (SemVer) v2.0.0"
---
# Changelog

All notable changes to this project will be documented in this file.

Format based on [Keep a Changelog]. This project follows [Semantic Versioning].

## [Unreleased]

## [0.1.0] - 2026-05-28

### Added

- Initial VS Code language support for WebIDL files with `.webidl` and `.idl`
  extensions.
- TextMate grammar for WebIDL syntax highlighting.
- Automatic WebIDL diagnostics powered by `webidl2.parse()` and
  `webidl2.validate()`.
- `WebIDL: Validate Document` command for manual validation of the active
  document.
- `WebIDL: Format Document` command and document formatter integration powered
  by `webidl2.write()`.
- Desktop and web extension entry points for VS Code-compatible editors.
- Deno-based build, package, typecheck, test, and coverage tasks.

[Unreleased]: https://github.com/nberlette/vscode-webidl/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/nberlette/vscode-webidl/releases/tag/v0.1.0
[Keep a Changelog]: https://keepachangelog.com/en/1.0.0/
[Semantic Versioning]: https://semver.org/spec/v2.0.0.html
