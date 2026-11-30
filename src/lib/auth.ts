import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { polar, checkout, portal } from "@polar-sh/better-auth";
import { ensurePolarCustomer, polarClient } from "./polar";

export const auth = betterAuth({
    plugins: [
        polar({
            client: polarClient,
            // Customer creation is done in databaseHooks below instead, so a Polar
            // error can never make sign-up fail after the user was already created.
            createCustomerOnSignUp: false,
            use: [
                checkout({
                    authenticatedUsersOnly: true,
                    successUrl: "/upgrade",
                }),
                portal(),
            ],
        }),
    ],

    socialProviders: {
        github: {
            clientId: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
        },
    },
    emailAndPassword: {
        enabled: true,
    },
    databaseHooks: {
        user: {
            create: {
                // New sign-ups get a Polar customer (linked by our user id as external id).
                // Non-blocking: see ensurePolarCustomer.
                after: async (user) => {
                    await ensurePolarCustomer(user);
                },
            },
        },
    },
    database: drizzleAdapter(db, {
        provider: "pg",
        schema: {
            ...schema,
        }
    }),
})