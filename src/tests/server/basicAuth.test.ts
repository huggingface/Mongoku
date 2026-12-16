import { isBasicAuthValid } from "$lib/server/basicAuth";
import { describe, expect, it } from "vitest";

function basicHeader(credentials: string): string {
	return `Basic ${Buffer.from(credentials).toString("base64")}`;
}

describe("basicAuth", () => {
	describe("isBasicAuthValid", () => {
		it("accepts the exact configured credentials", () => {
			expect(isBasicAuthValid(basicHeader("admin:secret"), "admin:secret")).toBe(true);
		});

		it("accepts a password containing colons", () => {
			expect(isBasicAuthValid(basicHeader("admin:se:cr:et"), "admin:se:cr:et")).toBe(true);
		});

		it("rejects a password truncated at the second colon", () => {
			// Regression: `split(":")` used to drop everything after the second
			// colon, so "admin:se" was accepted for "admin:se:cr:et".
			expect(isBasicAuthValid(basicHeader("admin:se"), "admin:se:cr:et")).toBe(false);
		});

		it("rejects an empty password when the configured one starts with a colon", () => {
			// Regression: "admin::secret" used to accept an empty password.
			expect(isBasicAuthValid(basicHeader("admin:"), "admin::secret")).toBe(false);
			expect(isBasicAuthValid(basicHeader("admin::secret"), "admin::secret")).toBe(true);
		});

		it("rejects wrong credentials", () => {
			expect(isBasicAuthValid(basicHeader("admin:wrong"), "admin:secret")).toBe(false);
			expect(isBasicAuthValid(basicHeader("other:secret"), "admin:secret")).toBe(false);
		});

		it("rejects a missing or malformed header", () => {
			expect(isBasicAuthValid(null, "admin:secret")).toBe(false);
			expect(isBasicAuthValid("", "admin:secret")).toBe(false);
			expect(isBasicAuthValid("Bearer abc", "admin:secret")).toBe(false);
			expect(isBasicAuthValid("Basic not-base64!!!", "admin:secret")).toBe(false);
		});

		it("is case-insensitive on the scheme", () => {
			const encoded = Buffer.from("admin:secret").toString("base64");
			expect(isBasicAuthValid(`basic ${encoded}`, "admin:secret")).toBe(true);
			expect(isBasicAuthValid(`BASIC ${encoded}`, "admin:secret")).toBe(true);
		});
	});
});
