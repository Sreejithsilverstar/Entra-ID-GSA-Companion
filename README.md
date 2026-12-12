# GSA Companion

GSA Companion is a free, open-source browser extension for [Microsoft Entra Global Secure Access](https://entra.microsoft.com/) that provides URL category lookup directly within the Microsoft Entra admin center.

I created this project after seeing customers face challenges in identifying website categories while configuring web content filtering policies in Microsoft Entra Internet Access. The extension makes category lookup available without switching to Graph Explorer.

**Author:** Sreejith Reghunathan Pillai, Microsoft MVP

> [v0.5.0 Community Preview](https://github.com/Sreejithsilverstar/Entra-ID-GSA-Companion/releases/tag/v0.5.0) — Validated in a live test tenant on 12 December 2026. Intended for testing and evaluation.

## Features

- Check website categories directly within the Microsoft Entra admin center.
- Retrieve the web category and category group from Microsoft Graph.
- View the connected tenant ID, with optional tenant name and initial onmicrosoft.com domain.
- Use your organization's own Microsoft Entra application registration and delegated permissions.
- No external backend, client secrets or application permissions required.

## Supported browsers

Designed for Microsoft Edge (Chromium) and Google Chrome (116 or later). The current release has been demonstrated in a live test tenant; broader browser compatibility testing is pending.

## Screenshots

**URL category lookup**

![Successful URL category lookup in Microsoft Entra](docs/images/live-category-result.webp)

**Connection settings**

![Connected tenant settings](docs/images/connection-settings.webp)

*Actual v0.5.0 test-tenant screenshots with identifying details redacted.*

## Prerequisites

- A Microsoft Entra work or school account and a test tenant with applicable Global Secure Access licensing and access. Web content filtering is a Microsoft Entra Internet Access capability, also included in Microsoft Entra Suite. See the [Global Secure Access licensing overview](https://learn.microsoft.com/en-us/entra/global-secure-access/overview-what-is-global-secure-access#licensing-overview) for product licensing requirements. The category lookup API documentation does not specify a separate lookup-specific license.
- A tenant-owned Microsoft Entra application registration and the delegated Microsoft Graph permissions described below.
- Administrator consent for `NetworkAccess.Read.All`.
- The appropriate Microsoft Entra role for web category lookup. Microsoft currently documents Global Secure Access Administrator for this operation. Use the least-privileged supported role and activate privileged access through PIM where applicable. Lower-privileged role alternatives have not been validated for this release.

## How to install

1. Open [GitHub Releases](https://github.com/Sreejithsilverstar/Entra-ID-GSA-Companion/releases/tag/v0.5.0) and download `GSA_Companion_v0.5.0_extension.zip` and `SHA256SUMS.txt`.
2. Verify the downloaded ZIP's SHA256 hash against the checksum file before extracting it.
3. Open `edge://extensions` or `chrome://extensions`.
4. Enable Developer mode and select **Load unpacked**.
5. Select the extracted folder containing `manifest.json`.
6. Pin GSA Companion to the browser toolbar.

No build or npm install is required. If using the repository source archive instead, select its `extension/` directory. The extension is not currently published in either browser store.

## How to configure

### 1. Register an application in Microsoft Entra ID

Open GSA Companion from the browser toolbar, expand **App registration & redirect URI**, and copy the exact redirect URI displayed.

In your test tenant, navigate to **Entra ID > App registrations > New registration**.

- Name: GSA Companion - Lab
- Supported account types: Accounts in this organizational directory only
- Authentication platform: Single-page application (SPA)
- Redirect URI: exact value displayed by the extension, typically `https://<extension-id>.chromiumapp.org/oauth2`
- Implicit grants: disabled
- Client secret: not required

![Register a single-tenant Microsoft Entra application with a SPA redirect URI](docs/images/app-registration.webp)

Under **API permissions**, add the following Microsoft Graph delegated permissions:

| Permission | Requirement | Purpose |
| --- | --- | --- |
| `NetworkAccess.Read.All` | Required | Retrieve the web category and category group |
| `User.Read` | Optional | Retrieve the tenant name and initial domain |

![Configure Microsoft Graph delegated API permissions for GSA Companion](docs/images/api-permissions.webp)

*The screenshot shows the configured permissions before administrator consent is granted.*

`NetworkAccess.Read.All` is the least-privileged delegated Graph permission documented for the [category lookup API](https://learn.microsoft.com/en-us/graph/api/networkaccess-connectivity-getwebcategorybyurl?view=graph-rest-beta). It also grants other Global Secure Access read permissions, although the extension does not expose those operations.

Grant administrator consent for `NetworkAccess.Read.All` and handle optional `User.Read` consent according to your tenant's policy. Do not add application permissions or read/write scopes.

### 2. Sign in

1. Open GSA Companion from the browser toolbar.
2. Enter your Directory (tenant) ID and Application (client) ID.
3. If you only require category lookup, clear **Show tenant name and initial domain** before signing in. This option is enabled by default in v0.5.0 and requests the optional `User.Read` scope.
4. Select **Sign in** and authenticate using a work or school account with the required permissions to access the web category checker.
5. Complete any applicable MFA or Conditional Access requirements.

The extension uses its own OAuth authorization code flow with PKCE. It does not extract access tokens from the Entra portal.

### 3. Check a URL

1. Open the Microsoft Entra admin center and navigate to **Global Secure Access > Secure > Web content filtering policies**.
2. Refresh the portal tab if needed and open **URL Category Checker**.
3. Verify that the connected tenant ID matches the intended tenant.
4. Enter a public website URL and select **Check category**.

The extension displays the category and category group returned by Microsoft Graph.

For example, in the v0.5.0 live test:

| URL | Web category | Category group |
| --- | --- | --- |
| `netflix.com` | Streaming Media And Downloads | HighBandwidth |

Categories may change over time. This is a category lookup utility, not an evaluation of whether your organization's security policies allow or block a website.

## Authentication and browser permissions

| Permission or host | Purpose |
| --- | --- |
| `identity` | Microsoft OAuth sign-in |
| `storage` | Store app/tenant settings locally and keep access tokens in trusted session storage |
| `https://entra.microsoft.com/*` | Display the checker in the portal |
| `https://login.microsoftonline.com/*` | Microsoft sign-in and token exchange |
| `https://graph.microsoft.com/*` | Category lookup and optional tenant metadata |

The extension sends a fixed read-only category request to Microsoft Graph. If tenant details are enabled, it also requests basic organization properties through `GET /v1.0/organization?$select=id,displayName,verifiedDomains` at sign-in, verifies the organization ID and displays the domain marked `isInitial`. If tenant metadata retrieval fails after sign-in, category lookup can still work.

Closing connection settings does not disconnect the session. Sign in again after session expiry, extension reload or browser restart. Disconnect before switching tenants: the extension does not automatically detect portal tenant changes.

## Privacy and security

Authentication and API requests are sent directly to Microsoft. There is no publisher backend, telemetry or saved URL lookup history. Access tokens are stored in trusted extension session storage; optional tenant metadata is also retained for the session.

Do not enter confidential URLs or paths. The inline checker shares the portal DOM; shadow DOM is not a security boundary. Redact tenant information before sharing screenshots. Review the delegated permissions and your organization's browser security policies before installation.

See [Privacy](PRIVACY.md) and [Security](SECURITY.md).

## Validation

The v0.5.0 release was demonstrated in a live test tenant, including sign-in, tenant metadata retrieval, full tenant ID display, bottom-right checker rendering and successful category lookup. The release commit also passed GitHub Actions JavaScript syntax checks, automated tests and version validation. CodeQL analysis for JavaScript/TypeScript and GitHub Actions completed successfully.

Broader browser and tenant testing, lower-privileged roles, category-only mode, and independent security review remain pending. Successful CodeQL execution does not establish that there are no security findings. See [Validation report](TEST_REPORT.md).

## Troubleshooting

| Issue | What to check |
| --- | --- |
| Checker not displayed | Reload the extension and refresh the Entra tab. Use a recognized Global Secure Access page. Depending on the portal layout, the launcher may appear in the command bar, navigation area or bottom-right corner. Placement detection is best effort. |
| Redirect mismatch | Copy the exact redirect URI shown in settings; register it for each extension installation. |
| AADSTS9002326 / AADSTS9002327 | Check the SPA redirect registration and sign-in logs. Do not add a secret or enable implicit grants to bypass an error. |
| Tenant details unavailable | Verify optional delegated User.Read consent, enable the tenant details option and reconnect. |
| HTTP 401 | Reconnect the extension. |
| HTTP 403 | Check Graph administrator consent, the required Entra role and applicable service access. |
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

## Licensing

GSA Companion is free and released under the [MIT License](LICENSE). The software license does not grant rights to Microsoft services or categorization data. Use of Microsoft Graph and Microsoft Entra services remains subject to Microsoft's applicable licensing requirements and [API Terms of Use](https://learn.microsoft.com/en-us/legal/microsoft-apis/terms-of-use).

## References

- [Microsoft GSA web category checker](https://learn.microsoft.com/en-us/entra/global-secure-access/how-to-check-web-content-filtering-categories)
- [Microsoft Graph category lookup API](https://learn.microsoft.com/en-us/graph/api/networkaccess-connectivity-getwebcategorybyurl?view=graph-rest-beta)
- [Global Secure Access licensing overview](https://learn.microsoft.com/en-us/entra/global-secure-access/overview-what-is-global-secure-access#licensing-overview)
- [Microsoft Graph list organization API](https://learn.microsoft.com/en-us/graph/api/organization-list?view=graph-rest-1.0)
- [OAuth authorization code flow](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow)
- [Chrome extension documentation](https://developer.chrome.com/docs/extensions/)

## Disclaimer

This is a free, independent community project, not an official Microsoft product. It is not endorsed or supported by Microsoft. The extension uses a Microsoft Graph beta API, which Microsoft does not support for production use. Use a test tenant and dedicated browser profile for evaluation. The software is provided as-is, without warranty or support commitments.

Feedback and suggestions are welcome through GitHub Issues. Report security vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

Copyright (c) 2026 Sreejith Reghunathan Pillai.
