import { agentsRouter } from '@/modules/agents/server/procedures';
import { createTRPCRouter } from '../init';
import { meetingsRouter } from '@/modules/meetings/server/procedures';
import { premiumRouter } from "@/modules/premium/server/procedures";
import { actionItemsRouter } from "@/modules/action-items/server/procedures";
import { homeRouter } from "@/modules/home/server/procedures";
 
export const appRouter = createTRPCRouter({
    agents: agentsRouter,
    meetings: meetingsRouter,
    premium: premiumRouter,
    actionItems: actionItemsRouter,
    home: homeRouter,
});
 
// export type definition of API
export type AppRouter = typeof appRouter;