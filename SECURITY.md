# Security reporting

Report suspected vulnerabilities through private repository security advisories if
enabled; otherwise contact the owner privately (do not post secrets or user media in
public issues). The owner should enable private vulnerability reporting and verify
the channel before accepting a release. Do not submit real tokens for reproduction.

Proposed service objectives: acknowledge within 3 working days; triage critical
reports within 1 working day of acknowledgement; contain, revoke exposed sessions
and preserve redacted evidence; fix with regression tests and coordinate disclosure
with reporter. Deadlines and owner availability require approval. No live service
or paid jobs are exposed by the P0 fixture. For possible leaked credentials,
revoke/rotate with provider, isolate the profile, pause submissions and review
history; deleting a commit alone does not remediate disclosure.
