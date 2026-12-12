# v0.3.0 test report

17 automated Node tests passed (10 retained core tests, 7 mock worker tests; rerun after styling changes). Checks cover URL validation, endpoint/method restriction, PKCE, OAuth state/callback checks, token response, sender restrictions, session status without token leakage, wrong tenant, invalid URL, result projection, basic throttling and expiry. JS syntax checks passed. ZIP structure verified. No network calls to Microsoft were made by tests.

Pending: real browser installation, portal menu/inline rendering, live authentication/SPA redirect behavior, real Graph result, tenant switching/consent/MFA/CA, independent security review, production approval and store certification. The inline panel uses shadow DOM for presentation isolation, not a security boundary. Use a lab only.
