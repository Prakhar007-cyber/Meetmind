import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { createTRPCContext } from '@/trpc/init';
import { appRouter } from '@/trpc/routers/_app';
 
const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext: createTRPCContext,
    // Print the real error in the terminal instead of a bare "500".
    onError: ({ path, error }) => {
      console.error(`[tRPC] ${path} failed:`, error.cause ?? error);
    },
  });
 
export { handler as GET, handler as POST };