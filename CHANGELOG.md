# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- From 1024 px on, a click on a project re-sorts the bubbles into an arrangement of its own that shows the project: preview, description, features, tech stack and links; below that width a project still opens in a window (see `docs/features/bubble-umsortieren.md`)
- Keyboard and screen-reader support for the project views: `Esc` and a back button lead home, the project content is read in one piece, the change is announced once
- Preview images for every project
- Open-Meteo credit in the weather cell

### Changed

- The project list holds five projects with thumbnails instead of seven
- Astgerecht replaces Rope Robin; BPM Trainer is labelled as an app design and no longer links to its empty domain
- The weather cell has one more dark gradient at the top right, so the Open-Meteo link stays readable
- The weather video pauses while a project is shown

### Removed

- The expand button on every cell at every width, and with it the large views: full-screen chat and the hourly and daily weather forecast
- The placeholder projects "OMR Dashboard" and "KI-Chatbot"
- Paranote's repository link, the address answers 404

### Fixed

- Screen readers: the project window's close button has a readable label, and project rows are announced without a doubled title
- Re-sort: the photo keeps its dark ground until it has landed, a theme switch fades the tiles together with the page, and the preview has a closed outline

## [1.1.0] - 2026-02-15

### Added

- Repository infrastructure setup (SEO, security headers, OG image support)

### Changed

- Refactored cell components with responsive mobile-first layout

### Fixed

- Chat input clipped at 1024px viewport
- Tiered responsive scaling for 1024px+ breakpoints

## [1.0.0] - 2025

### Added

- Initial release: Bento portfolio design
- Experience, projects, socials, and contact form sections
- Apple editorial design aesthetic with Instrument Serif + DM Sans typography
- Light/dark mode support
- Grain texture and animated gradient borders
- Terminal portfolio redesign with Matrix theme
