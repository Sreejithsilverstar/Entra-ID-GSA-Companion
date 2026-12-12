# Security

This is a developer preview for lab use. It uses a separate OAuth client with PKCE and delegated `NetworkAccess.Read.All`. No secrets, application permissions or portal tokens are required. The scope is broader than a category lookup; the fixed GET operation is an application control, not a token restriction. The inline UI is not a security boundary. Verify tenant alignment before every lookup and avoid confidential URLs. Do not use unreviewed builds in privileged production browser profiles.

Report vulnerabilities privately to the repository maintainer through GitHub private vulnerability reporting if enabled; otherwise contact the maintainer privately. Do not post tokens, credentials or tenant information in public issues. Live browser and security validation are pending; see TEST_REPORT.md.
