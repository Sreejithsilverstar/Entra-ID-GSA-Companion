# Validation report — v0.5.0 developer preview

## v0.3.0 historical automated tests

17 automated Node tests passed (10 core and 7 mock worker tests). Syntax and ZIP checks passed. These tests did not call Microsoft Graph.

## Live lab evidence — 12 December 2026 (v0.3.0)

Maintainer-provided screenshots show the extension installed and connected, the floating checker opening on Web Filtering Policies (V2), and a successful live lookup for `netflix.com`: Streaming Media And Downloads, group HighBandwidth. This validates the demonstrated end-to-end path in one tenant, not every supported browser or configuration.

## v0.4.0 preliminary checks

The committed content script parsed successfully. Five isolated mock-DOM checks of command-anchor selection passed: V2 command bar, V1 command bar, unrelated page, missing Refresh command, and narrow command bar. These checks do not establish actual portal placement or full UI behavior.

## Outstanding portal layout and browser checks

Confirm the new command-bar placement on V1/V2, fallback placement, narrow windows, portal navigation and re-rendering, connection label, tenant ID display, as part of future live testing. Validate Edge and Chrome separately, tenant switching, expiry, consent revocation, MFA/CA, and independent security review before wider distribution. The inline panel shares the portal DOM; shadow DOM is not a security boundary.

## v0.5.0

Maintainer screenshot confirms v0.4.0 returned Netflix's category successfully, showed Connection settings, and used the floating launcher; the panel was at the upper right. v0.5.0 restores bottom-right placement and adds optional tenant metadata. Maintainer-provided screenshots dated 12 December 2026 confirm the v0.5.0 connected settings, display of organization name and initial onmicrosoft.com domain, full tenant ID, bottom-right panel on Web Filtering Policies (V2), and a successful live Netflix lookup (Streaming Media And Downloads; HighBandwidth). The displayed retrieval timestamp is 2026-12-12T13:55:27.894Z. This demonstrates one live lab path. Command-bar placement, category-only mode, metadata failure handling, tenant switching, Edge/Chrome coverage, lower-privileged role testing and independent security review remain pending.

## v0.5.0 release automation — 12 December 2026

The published tag `v0.5.0` points to commit `c5597b15276e5978c730d141805c341f4c78b32b`.

- [Extension Validation](https://github.com/Sreejithsilverstar/Entra-ID-GSA-Companion/actions/runs/48984034423): JavaScript syntax checks, automated tests and manifest/package version validation passed.
- [CodeQL Setup](https://github.com/Sreejithsilverstar/Entra-ID-GSA-Companion/actions/runs/48984143092): GitHub Actions and JavaScript/TypeScript analysis completed successfully. Security alert inventory and independent security review were not verified by this check.
- The [immutable community pre-release](https://github.com/Sreejithsilverstar/Entra-ID-GSA-Companion/releases/tag/v0.5.0) contains an extension ZIP and SHA256 checksum file. On 12 December 2026, the maintainer downloaded `GSA_Companion_v0.5.0_extension.zip` and calculated its SHA256 checksum. The calculated hash matched the published `SHA256SUMS.txt` entry: `2b26f5944fd80fc28f40545e144c9850e17b87aec542e958147263c268020e4d`. This confirms the downloaded ZIP matches the published checksum (maintainer-reported verification). The packaged ZIP was subsequently inspected and matched the tagged source; see release asset inspection below. Independent security review remains pending.

## v0.5.0 source archive inspection — 12 December 2026

The separately downloaded GitHub source archive `Entra-ID-GSA-Companion-0.5.0.zip` was inspected with AI-assisted tooling. Its SHA256 was `2670d0663d0b013b8937d6edb62c610a0acf83d8262701713ea80d0b1c5d0ff3`. ZIP CRC checks passed; no duplicate entries, absolute paths, parent-directory traversal entries or symbolic links were detected. Git blob hashes of all 13 extension files present in the archive, both test files and `package.json` matched their corresponding files at tag `v0.5.0` (16 files compared). All five JavaScript files passed syntax checks, and all 20 automated tests passed locally using Node.js 22.16.0. These tests did not exercise a live browser or Microsoft Graph.

This inspection applies to the source archive, not the separately packaged `GSA_Companion_v0.5.0_extension.zip` release asset. The release asset was subsequently inspected separately; see below. GitHub security alert status was subsequently reported by the maintainer; see below. Independent security review remains pending.

## v0.5.0 release asset inspection — 12 December 2026

The maintainer-provided copy of `GSA_Companion_v0.5.0_extension.zip` (31,961 bytes) was independently hashed using AI-assisted tooling. SHA256 `2b26f5944fd80fc28f40545e144c9850e17b87aec542e958147263c268020e4d` matched the maintainer-provided published checksum entry. ZIP CRC checks passed; no duplicate entries, unsafe paths or symbolic links were detected. All 14 packaged files (13 extension files and the root MIT LICENSE) matched the corresponding Git blob hashes at tag `v0.5.0`. No unexpected files or missing manifest file references were detected. Manifest V3 and extension version 0.5.0 were confirmed. All five packaged JavaScript files passed syntax checks. A limited static scan of JavaScript, HTML and CSS found no common hardcoded credential patterns, JWT-shaped tokens, private keys, eval/new Function calls or non-Microsoft literal HTTP(S) hosts. The publisher client ID is blank. These checks establish package integrity and source correspondence, not absence of vulnerabilities or malicious behavior. Broader live browser/tenant testing and independent security review remain pending. See the GitHub security alert status below.

## GitHub security alert status — 12 December 2026

The maintainer reported no GitHub security alerts on 12 December 2026. The accompanying repository Security and quality overview screenshot confirms that Dependabot alerts, code scanning alerts, secret scanning alerts, the security policy and security advisories are enabled. Private vulnerability reporting was disabled at the time of the screenshot and was subsequently enabled by the maintainer on 12 December 2026 (maintainer-reported).

The overview screenshot confirms feature enablement, not the individual alert counts. The no-alert status is maintainer-reported; individual alert inventories have not been independently inspected. A lack of reported alerts is not proof of the absence of vulnerabilities. Independent security review and broader live browser/tenant testing remain pending.
