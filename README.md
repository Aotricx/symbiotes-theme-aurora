# Aurora theme

Aurora theme: northern lights, with its own assistant jar

> **Generated mirror.** This repository is generated from Aotricx/Symbiotes (`plugins/symbiotes.theme-aurora`) at commit `7392641350c2`. Changes are made in the main repository and mirrored here at each plugin release.

| | |
|---|---|
| Plugin id | `symbiotes.theme-aurora` |
| Version | 0.1.0 |
| Category | Appearance |
| Marketplace | [Official listing](https://symbiotes.dev/plugins/symbiotes.theme-aurora) |
| Runs in | UI |
| Provides | none |
| Requires | none |
| Optional | none |
| Source release | 0.2.317 |

## Install

Open **Plugins** in Symbiotes and choose **Install**. Symbiotes installs and updates official plugins from its own release feed.

The release `v0.1.0` of this repository carries the same bundle, `symbiotes.theme-aurora-0.1.0.symbiotes-plugin` (SHA-256 `e9ac35be5d8118b5d59bcbea741b1ec2f381b08313e1f9bd3e2b663cd2a6d9cc`), for reference. It is not an update channel.

## What is here

- `plugins/symbiotes.theme-aurora/`: the plugin's source, manifest and its README with release notes.
- `packages/theme-art/`, `packages/ui/`: shared source from the main repository that this plugin imports, at the same paths, so its relative imports resolve. Only files reached through value imports are included; type-only imports and npm dependencies are not.
- `.symbiotes-mirror.json`: the source commit, version and bundle checksum this mirror was generated from.

## Building

The release bundle is self-contained and is what Symbiotes runs. To build from source, use the main repository (`yarn install`, then `yarn build`): it supplies the workspace packages, npm dependencies and the plugin SDK. This repository alone does not build.

## License

Business Source License 1.1, see [LICENSE](LICENSE). Files under other licenses keep the notices next to them and in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Paths such as `vendor/` and `docs/` in the license and notices refer to the main repository.
