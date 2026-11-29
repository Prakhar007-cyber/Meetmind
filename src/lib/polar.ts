import "server-only";

import { createPolarCore } from "@polar-sh/sdk/2026-10";
import { getStateExternalCustomers } from "@polar-sh/sdk/2026-10/services/customers";

// Polar SDK v1 core client (the Better Auth Polar plugin requires `createPolarCore`).
// Sandbox = test payments with test cards; switch to "production" when going live.
export const polarClient = createPolarCore({
    accessToken: process.env.POLAR_ACCESS_TOKEN!,
    environment: "sandbox",
});

/**
 * The user's Polar customer state (active subscriptions etc.), or null when the
 * user has no Polar customer yet. Users who signed up before Polar was added
 * have none until their first checkout, so they are treated as free users.
 */
export const getCustomerState = async (userId: string) => {
    if (!process.env.POLAR_ACCESS_TOKEN) {
        throw new Error("POLAR_ACCESS_TOKEN is not set in .env (Polar sandbox organization access token)");
    }

    try {
        return await getStateExternalCustomers(polarClient)(userId);
    } catch (error) {
        if ((error as { statusCode?: number }).statusCode === 404) return null;
        throw error;
    }
};
