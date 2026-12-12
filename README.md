# GSA Companion

A browser extension for [Microsoft Entra Global Secure Access](https://entra.microsoft.com/) that adds a URL Category Checker to the Entra admin center.

I created this free community project after seeing customers struggle to find the actual web category assigned to a website while configuring web content filtering policies in Microsoft Entra Internet Access. The extension makes the lookup available in the portal without switching to Graph Explorer.

**Author:** Sreejith Reghunathan Pillai, Microsoft MVP

> Developer preview (v0.5.0). Validated in a live test tenant on 12 December 2026: sign-in, tenant metadata, bottom-right panel and URL category lookup. Use a test tenant and dedicated browser profile; broader validation is pending.

## Supported browsers

- Microsoft Edge (Chromium)
- Google Chrome (116 or later)

## How to install

1. Download the source ZIP from GitHub (Code > Download ZIP), or clone the repository.
2. Extract the ZIP and open `edge://extensions` or `chrome://extensions`.
3. Enable Developer mode and select **Load unpacked**.
4. Select the `extension/` directory containing `manifest.json`.
5. Pin GSA Companion to the browser toolbar.

No build or npm install is required. The extension is not yet published to either browser store.

## Features

- Adds a URL Category Checker command beside Create policy / Refresh on supported Web Filtering Policies pages when the command bar is detected. Falls back to the navigation entry or floating button on other supported GSA layouts.
- Retrieves the web category and category group directly from Microsoft Graph.
- Opens the checker at the bottom-right. Displays the full tenant ID, and optionally the connected organization's display name and initial onmicrosoft.com domain.
- Uses the customer's own delegated Entra permissions. No publisher backend or client secret is required.

### Screenshots from the Entra admin center

**URL category lookup (v0.5.0)**

The checker displays the connected tenant name, initial onmicrosoft.com domain and tenant ID, with the result directly inside the Web Filtering Policies (V2) page.

![Successful URL category lookup in Microsoft Entra](docs/images/live-category-result.webp)

**Connection settings (v0.5.0)**

The extension uses a separate Microsoft sign-in and supports optional tenant details.

![Connected tenant settings](docs/images/connection-settings.webp)

*Actual test-tenant screenshots with identifying details redacted.*

### Live validation

On 12 December 2026, v0.5.0 returned this result in a live test tenant:

| URL | Web category | Category group |
| --- | --- | --- |
| `netflix.com` | Streaming Media And Downloads | HighBandwidth |

The test confirmed sign-in, tenant name and initial domain retrieval, full tenant ID display, bottom-right checker rendering and a successful Microsoft Graph lookup. Command-bar placement, category-only mode, tenant switching and broader security validation remain pending.

## How to configure

### 1. Register an application in Microsoft Entra ID

Open the extension toolbar icon, expand **App registration & redirect URI**, and copy the exact redirect URI displayed.

In your test tenant, go to **Entra ID > App registrations > New registration**.

- Name: GSA Companion - Lab
- Supported account types: Accounts in this organizational directory only
- Authentication platform: Single-page application (SPA)
- Redirect URI: exact value shown by the extension, typically `https://<extension-id>.chromiumapp.org/oauth2`
- Implicit grants: disabled
- Client secret: not required

Under **API permissions**, add Microsoft Graph delegated `NetworkAccess.Read.All`. For optional tenant name and initial domain, also add delegated `User.Read` (or leave the existing permission in place). Grant administrator consent for the required scopes according to your tenant's policy. Do not add application permissions. To use category lookup alone, clear **Show tenant name and initial domain** in settings before sign-in.

### 2. Sign in

1. Open GSA Companion from the browser toolbar.
2. Enter the Directory (tenant) ID and Application (client) ID.
3. Select **Sign in** and authenticate with a work or school account with the active Global Secure Access Administrator role and the necessary GSA licensing and provisioning.
4. Complete MFA or Conditional Access requirements when prompted.

The extension uses its own OAuth authorization code flow with PKCE; it does not extract the portal's access token. SPA sign-in and token redemption were demonstrated in the v0.3.0 test tenant.

### 3. Check a URL

Navigate to **Global Secure Access > Secure > Web filtering policies** and refresh the portal tab. Select **URL Category Checker** next to the policy commands (or the navigation/floating fallback). Verify that the full connected tenant ID matches the portal, enter a public URL and select **Check category**.

For example, Microsoft documents `msn.com/en-us/sports` as returning `Sports` and `GeneralSurfing`. Actual results may change. This is a category lookup, not a test of whether a particular security profile permits or blocks traffic.

## Authentication and permissions

| Permission | Purpose |
| --- | --- |
| Graph delegated `NetworkAccess.Read.All` | Read category via the documented Graph beta endpoint. This scope allows other GSA reads as well. |
| Graph delegated `User.Read` (optional) | Read basic organization name and verified domains using a fixed Graph v1.0 GET request. |
| `identity` | Microsoft OAuth sign-in |
| `storage` | Save app/tenant settings locally and retain the token in trusted session storage |
| `https://entra.microsoft.com/*` | Add the checker to the portal page |
| `https://login.microsoftonline.com/*` | Token exchange |
| `https://graph.microsoft.com/*` | Category lookup |

The extension calls a fixed category GET endpoint and encodes the supplied URL. When tenant details are enabled, it also calls `GET /v1.0/organization?$select=id,displayName,verifiedDomains` once at sign-in, validates the returned tenant ID, and uses the domain marked `isInitial`. A failed metadata lookup does not prevent category checking. No other Graph operations are exposed in its UI. Tokens stay in trusted extension session storage; closing settings does not disconnect. Sign in again after session expiry, extension reload or browser restart. Use Disconnect before switching tenants. The extension does not automatically detect portal tenant switches.

## Privacy and security

There is no publisher backend, telemetry or saved lookup history. The entered public hostname/path is sent to Microsoft Graph. Optional organization metadata is retained in session storage and displayed in the inline panel; mask identifiers before sharing screenshots. Do not enter confidential URLs: the inline UI shares the portal DOM, and shadow DOM is not a security boundary. Review the code and the broader delegated permission before installation on privileged admin browsers. See [Privacy](PRIVACY.md) and [Security](SECURITY.md).

## Upgrade from v0.4.0

Reload the extension in its existing folder, add optional delegated `User.Read` if desired, disconnect and sign in again. Existing sessions may show unavailable metadata until reconnected. No browser permission or redirect URI changes are needed when the extension ID is unchanged.

## Troubleshooting

| Issue | What to check |
| --- | --- |
| Checker not displayed | Reload the extension and Entra page; use a recognized GSA page. Command-bar and navigation matching are best effort. |
| Redirect mismatch | Copy the exact redirect URI again; register the URI for each browser installation. |
| AADSTS9002326 / AADSTS9002327 | Check SPA redirect registration and sign-in logs. Do not add a secret or enable implicit grants to bypass an error. |
| Tenant details unavailable | Enable tenant details, check delegated User.Read and consent, and reconnect. Category checking can continue. |
| HTTP 401 | Reconnect the extension. |
| HTTP 403 | Check delegated admin consent, active GSA role, licensing and provisioning. |
| HTTP 429 | Wait before retrying; observe Microsoft Graph throttling. |

## Development

Plain JavaScript, HTML and CSS; no dependencies or build step. Run `npm test` using Node.js 22 or later.

```text
extension/     Browser extension (load unpacked here)
docs/images/   Documentation screenshots and illustrations
tests/         Automated tests
README.md      Installation and configuration
CHANGELOG.md   Release history
SECURITY.md    Security guidance
PRIVACY.md     Privacy notice
PUBLISHING.md  Community distribution checklist
TEST_REPORT.md Validation status
```

## References

- [Microsoft GSA web category checker](https://learn.microsoft.com/en-us/entra/global-secure-access/how-to-check-web-content-filtering-categories)
- [Microsoft Graph category lookup API](https://learn.microsoft.com/en-us/graph/api/networkaccess-connectivity-getwebcategorybyurl?view=graph-rest-beta)
- [OAuth authorization code flow](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow)
- [Chrome extension documentation](https://developer.chrome.com/docs/extensions/)

## Disclaimer

This is a free, independent community project created to help IT professionals working with Microsoft Entra Global Secure Access. It is not an official Microsoft product and is not supported or endorsed by Microsoft. It is provided as-is, without warranty or support commitments. The underlying Microsoft Graph API is in beta; Microsoft does not support beta APIs for production use. Review Microsoft's API terms and your organization's policies before use or distribution. Validate in a test environment first.

Copyright (c) 2026 Sreejith Reghunathan Pillai. Licensed under the [MIT License](LICENSE).
