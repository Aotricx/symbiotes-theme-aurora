# Provenance of the Aurora art

The backdrop is generated at runtime by code in `src/art.ts`, written for this repository. No raster images, photographs, stock imagery, fonts, third-party shaders or third-party code are bundled or fetched, and the art does not recreate an existing painting, photograph, film, game or logo. Randomness is a seeded generator (`rng` in `packages/theme-art/src/index.ts`), so every picture and frame is reproducible.

| Art id | Kind | How it is made | Author |
|---|---|---|---|
| `aurora` | scene | WebGL fragment shader: curtain bands from hand-written noise, silhouetted ridges and lake reflection; SVG poster | Generated for this repository (GPT-6.3-Astra, directed and reviewed in this repository) |
