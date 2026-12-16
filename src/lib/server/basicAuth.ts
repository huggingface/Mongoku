import { timingSafeEqual } from "node:crypto";

/**
 * Checks an HTTP Basic `Authorization` header against the configured
 * `user:password` credentials (MONGOKU_AUTH_BASIC).
 *
 * The configured value is compared as a whole, never split on `:` — RFC 7617
 * only forbids colons in the user-id, so the password may contain them.
 * The comparison is constant-time.
 */
export function isBasicAuthValid(header: string | null, configuredCredentials: string): boolean {
	if (!header?.toLowerCase().startsWith("basic ")) {
		return false;
	}

	const received = Buffer.from(header.slice("basic ".length).trim(), "base64");
	const expected = Buffer.from(configuredCredentials);

	return received.length === expected.length && timingSafeEqual(received, expected);
}
