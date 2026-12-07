/**
 * Sign-in allowlist. `raw` is the ALLOWED_EMAILS env var: a comma-separated
 * list of addresses, compared case-insensitively.
 *
 * Fails closed: when the list is unset or empty nobody is allowed, so a
 * deployment that forgets the variable doesn't silently reopen sign-up.
 */
export function isEmailAllowed(
  email: string | null | undefined,
  raw: string | undefined
): boolean {
  if (!email) return false;

  const allowed = (raw ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  return allowed.includes(email.trim().toLowerCase());
}
