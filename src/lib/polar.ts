import "server-only";

import { createPolarCore } from "@polar-sh/sdk/2026-10";
import {
    createCustomers,
    getStateExternalCustomers,
    listCustomers,
    updateCustomers,
} from "@polar-sh/sdk/2026-10/services/customers";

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

/**
 * Creates (or links) the Polar customer for a newly signed-up user.
 * Never throws: if Polar rejects the call (e.g. an email domain that can't
 * receive mail, or Polar being down), sign-up still succeeds. Checkout links
 * the customer later by external id, so nothing is lost.
 */
export const ensurePolarCustomer = async (user: { id: string; email: string; name: string }) => {
    try {
        const existing = await listCustomers(polarClient)({ email: user.email });
        const individual = existing.items.find((customer) => customer.type === "individual");

        if (individual) {
            // Same email already in Polar (e.g. a previous account): link it to this user.
            if (individual.external_id === null) {
                await updateCustomers(polarClient)(individual.id, { external_id: user.id });
            }
            return;
        }

        await createCustomers(polarClient)({
            email: user.email,
            name: user.name,
            external_id: user.id,
        });
    } catch (error) {
        console.error(`[polar] Could not create customer for user ${user.id}:`, error instanceof Error ? error.message : error);
    }
};
