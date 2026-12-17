# Aurora theme

Aurora (northern lights) for Appearance → Theme: an animated background with a palette and an assistant jar made for it. UI only; disabling the plugin removes the theme, and a workspace on it paints Graphite until it is enabled again.

The scene is drawn in code (WebGL, with an SVG poster; no images, fonts or third-party code); see `PROVENANCE.md`. It runs at reduced resolution, stops while the window is hidden or unfocused, and stands still with *Animate backgrounds* off or reduced motion.

Install on an existing profile with `yarn plugins:install symbiotes.theme-aurora`. The jar follows the theme when `symbiotes.personal-assistant` is installed.

The theme id is `symbiotes.theme-aurora/aurora`.

Shared code (the seeded generator, the WebGL helper and the theme contribution) is `packages/theme-art`, bundled into this plugin at build time.

### Unreleased

- First release.
