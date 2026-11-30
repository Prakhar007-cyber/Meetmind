import { count, desc, eq, getTableColumns, sql } from "drizzle-orm";

import { db } from "@/db";
import { actionItems, agents, meetings } from "@/db/schema";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

export const homeRouter = createTRPCRouter({
    // Everything the home page needs, scoped to the logged-in user.
    getOverview: protectedProcedure.query(async ({ ctx }) => {
        const userId = ctx.auth.user.id;

        const [[agentStats], meetingStats, [actionItemStats], recentMeetings] = await Promise.all([
            db
                .select({ total: count() })
                .from(agents)
                .where(eq(agents.userId, userId)),

            db
                .select({
                    status: meetings.status,
                    total: count(),
                    // Seconds spent in meetings that have both a start and an end.
                    seconds: sql<number>`coalesce(sum(extract(epoch from (${meetings.endedAt} - ${meetings.startedAt}))), 0)`.mapWith(Number),
                })
                .from(meetings)
                .where(eq(meetings.userId, userId))
                .groupBy(meetings.status),

            db
                .select({
                    open: sql<number>`count(*) filter (where ${actionItems.completed} = false)`.mapWith(Number),
                    total: count(),
                })
                .from(actionItems)
                .where(eq(actionItems.userId, userId)),

            db
                .select({
                    ...getTableColumns(meetings),
                    agent: agents,
                    duration: sql<number>`EXTRACT(EPOCH FROM (ended_at - started_at))`.as("duration"),
                })
                .from(meetings)
                .innerJoin(agents, eq(meetings.agentId, agents.id))
                .where(eq(meetings.userId, userId))
                .orderBy(desc(meetings.createdAt), desc(meetings.id))
                .limit(5),
        ]);

        const countByStatus = (status: (typeof meetingStats)[number]["status"]) =>
            meetingStats.find((row) => row.status === status)?.total ?? 0;

        return {
            agentCount: agentStats.total,
            meetingCount: meetingStats.reduce((sum, row) => sum + row.total, 0),
            upcomingCount: countByStatus("upcoming"),
            activeCount: countByStatus("active"),
            completedCount: countByStatus("completed"),
            processingCount: countByStatus("processing"),
            cancelledCount: countByStatus("cancelled"),
            totalMeetingSeconds: meetingStats.reduce((sum, row) => sum + row.seconds, 0),
            openActionItems: actionItemStats.open,
            totalActionItems: actionItemStats.total,
            recentMeetings,
        };
    }),
});
