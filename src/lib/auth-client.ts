import { createAuthClient } from "better-auth/react"
import { polarClient } from "@polar-sh/better-auth/client"

export const authClient = createAuthClient({
    // Adds authClient.checkout(...) and authClient.customer.portal()
    plugins: [polarClient()],
})
