import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Authentication is application-managed; not Neon Managed Auth.
  auth: false,
  buckets: {
    "ticket-evidence": { access: "private" },
  },
  // Both production and development are persistent. No automatic expiry.
});
