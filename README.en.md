<p align="center"><img src="assets/logo.webp" width="192" height="192" alt="WorkBuddy Connect Community logo"></p>

<h1 align="center">WorkBuddy Connect Community</h1>

<p align="center">Reuse WorkBuddy or WorkBuddy AI desktop sign-in inside DSH, including product-specific models, context choices and observed usage.</p>

<p align="center"><a href="https://github.com/tangyixiao/dsh-workbuddy-connect-community"><img src="docs/assets/banner-en.svg" width="100%" alt="WorkBuddy Connect Community — Project and usage guide"></a></p>

<p align="center"><a href="README.md">简体中文</a> · <a href="README.en.md">English</a></p>

[![Stars](https://img.shields.io/github/stars/tangyixiao/dsh-workbuddy-connect-community?style=flat)](https://github.com/tangyixiao/dsh-workbuddy-connect-community/stargazers) [![CI](https://img.shields.io/github/actions/workflow/status/tangyixiao/dsh-workbuddy-connect-community/check.yml?branch=main)](https://github.com/tangyixiao/dsh-workbuddy-connect-community/actions/workflows/check.yml) [![License](https://img.shields.io/github/license/tangyixiao/dsh-workbuddy-connect-community)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-workbuddy-connect-community)](https://www.npmjs.com/package/dsh-workbuddy-connect-community)

![WorkBuddy model selection](assets/1.png)

Historical upstream screenshot of the model menu; current models, prices and plans come from the actual client.

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/feature-1-en-dark.svg"><img src="docs/assets/feature-1-en-light.svg" width="260" alt="Two products: Separate China and international providers"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/feature-2-en-dark.svg"><img src="docs/assets/feature-2-en-light.svg" width="260" alt="Desktop sign-in: Existing provider IDs and account boundaries"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/feature-3-en-dark.svg"><img src="docs/assets/feature-3-en-light.svg" width="260" alt="Models and usage: Show observed credit usage, not estimates"></picture>
</p>

## Get started

Desktop: install the release `.tgz` through Extensions → Plugin Management → Add Plugin. For a Web profile you explicitly control:

```sh
dsh plugin --profile web add dsh-workbuddy-connect-community@0.1.37
```

Sign in to the matching desktop product. Disable the original `dsh-workbuddy-connect` before enabling this community package; they share provider IDs. Use `dsh-workbuddy-connect-community doctor --share` for a redacted diagnostic.

## Status and compatibility

| Item | Current source of truth |
| --- | --- |
| Source version | `0.1.37` · see [package.json](package.json) |
| Distribution | `npm` · [Releases](https://github.com/tangyixiao/dsh-workbuddy-connect-community/releases) |
| Declared DSH versions in source | `rc.1` through `rc.5` in both the `0.2.1` and `0.2.2` series, plus `0.3.0-rc.2`, `0.3.0-rc.3`, `0.3.0-rc.4`, `0.3.0-rc.5`, `0.4.0-rc.1`, and `0.4.0-rc.2` (sixteen exact versions) |
| Host Node.js | `^22.19.0 \|\| >=24.0.0` |
| Development | [Open issues](https://github.com/tangyixiao/dsh-workbuddy-connect-community/issues?q=is%3Aissue+is%3Aopen) · [CI](https://github.com/tangyixiao/dsh-workbuddy-connect-community/actions) |

Check the release notes for the version you install. See [DSH compatibility](https://github.com/tangyixiao/dsh-workbuddy-connect-community/actions/workflows/dsh-compatibility.yml) and [maintenance](docs/maintenance.md#dsh-compatibility--dsh-兼容性) for Web test runs and Desktop channel reports.

The `usage.credit` beside a message is an observed value for one upstream response linked to that message. Records live in bounded memory and may disappear; they are not a durable billing ledger or a session total. A separate bounded history retains this plugin’s observed usage, excluding other clients and official account-wide totals. Validate catalogs, local sign-in and live upstream requests separately.

`0.1.24` fixes valid requests being rejected as `account_changed` on older hosts such as DSH `0.2.1-rc.5` that do not call `prepareHeaders`. Account scope travels with each captured request profile; calls prepared before an account switch are still rejected. Context refresh and HTTP admission protection from `0.1.23` are retained. See the [release notes](docs/release-notes-0.1.24.md).

[Account credits, retained usage and check-in outcomes](docs/accounts-and-usage.md) · [Detailed usage, configuration and troubleshooting](docs/guide.en.md) · [Acceptance steps](docs/acceptance.md) · [Feature roadmap and prerequisites](docs/roadmap.md)

## Development and participation

Use pnpm 10 for source checks. Use Node.js 22.22.2 or later on the 22.x line, or 24.15.0 or later on the 24.x line.

```sh
pnpm install --frozen-lockfile
pnpm run check
node tools/check-repository.mjs
```

[Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Questions](https://github.com/tangyixiao/dsh-workbuddy-connect-community/discussions) · [Report a bug](https://github.com/tangyixiao/dsh-workbuddy-connect-community/issues/new/choose) · [Security](SECURITY.md) · [Maintenance](docs/maintenance.md)

## Star History

<picture><source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=tangyixiao/dsh-workbuddy-connect-community&amp;type=date&amp;theme=dark&amp;legend=top-left"><img src="https://api.star-history.com/chart?repos=tangyixiao/dsh-workbuddy-connect-community&amp;type=date&amp;legend=top-left" width="900" alt="WorkBuddy Connect Community Star History"></picture>

[Interactive chart](https://www.star-history.com/?repos=tangyixiao%2Fdsh-workbuddy-connect-community&type=date) · [GitHub Stars](https://github.com/tangyixiao/dsh-workbuddy-connect-community/stargazers)

The external chart uses real star records and may be cached or unavailable; no development percentage is inferred.

## Origin and licenses

[Software license](LICENSE) · [Logo artwork and attribution](assets/NOTICE.md)

Software retains its existing license. Whale-girl derivative artwork is separately CC BY-NC-SA 4.0 with the attribution chain for 上善, ZipZipPipe and Small-tailqwq.

Based on [Corrine Hu’s dsh-workbuddy-connect](https://github.com/corrinehu/dsh-workbuddy-connect); original MIT notices remain in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).
