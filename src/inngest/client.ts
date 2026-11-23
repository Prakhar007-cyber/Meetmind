import { Inngest } from "inngest"

// Inngest v4 defaults to cloud mode (needs INNGEST_SIGNING_KEY).
// Use the local Dev Server outside production.
export const inngest = new Inngest({
    id: "meet-mind-2",
    isDev: process.env.NODE_ENV !== "production",
});