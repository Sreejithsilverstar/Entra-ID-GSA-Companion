# Validation report — v0.5.0 developer preview

## v0.3.0 historical automated tests

17 automated Node tests passed (10 core and 7 mock worker tests). Syntax and ZIP checks passed. These tests did not call Microsoft Graph.

## Live lab evidence — 12 December 2026 (v0.3.0)

Maintainer-provided screenshots show the extension installed and connected, the floating checker opening on Web Filtering Policies (V2), and a successful live lookup for `netflix.com`: Streaming Media And Downloads, group HighBandwidth. This validates the demonstrated end-to-end path in one tenant, not every supported browser or configuration.

## v0.4.0 preliminary checks

The committed content script parsed successfully. Five isolated mock-DOM checks of command-anchor selection passed: V2 command bar, V1 command bar, unrelated page, missing Refresh command, and narrow command bar. These checks do not establish actual portal placement or full UI behavior.

## v0.4.0 validation pending

Confirm the new command-bar placement on V1/V2, fallback placement, narrow windows, portal navigation and re-rendering, connection label, tenant ID display, and rerun the automated tests. Validate Edge and Chrome separately, tenant switching, expiry, consent revocation, MFA/CA, and independent security review before wider distribution. The inline panel shares the portal DOM; shadow DOM is not a security boundary.

## v0.5.0

Maintainer screenshot confirms v0.4.0 returned Netflix's category successfully, showed Connection settings, and used the floating launcher; the panel was at the upper right. v0.5.0 restores bottom-right placement and adds optional tenant metadata. Maintainer-provided screenshots dated 12 December 2026 confirm the v0.5.0 connected settings, display of organization name and initial onmicrosoft.com domain, full tenant ID, bottom-right panel on Web Filtering Policies (V2), and a successful live Netflix lookup (Streaming Media And Downloads; HighBandwidth). The displayed retrieval timestamp is 2026-12-12T13:55:27.894Z. This demonstrates one live lab path. Command-bar placement, category-only mode, metadata failure handling, tenant switching, Edge/Chrome coverage, full automated regression tests for v0.5.0 and independent security review remain pending.
