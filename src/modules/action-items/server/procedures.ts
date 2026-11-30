import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

import { db } from "@/db";
import { inngest } from "@/inngest/client";
import { actionItems, meetings } from "@/db/schema";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

export const actionItemsRouter = createTRPCRouter({
    getMany: protectedProcedure
        .input(z.object({ meetingId: z.string() }))
        .query(async ({ ctx, input }) => {
            return db
                .select()
                .from(actionItems)
                .where(
                    and(
                        eq(actionItems.meetingId, input.meetingId),
                        eq(actionItems.userId, ctx.auth.user.id),
                    )
                )
                .orderBy(actionItems.createdAt, actionItems.id);
        }),

    toggle: protectedProcedure
        .input(z.object({ id: z.string(), completed: z.boolean() }))
        .mutation(async ({ ctx, input }) => {
            const [updatedItem] = await db
                .update(actionItems)
                .set({ completed: input.completed, updatedAt: new Date() })
                .where(
                    and(
                        eq(actionItems.id, input.id),
                        eq(actionItems.userId, ctx.auth.user.id),
                    )
                )
                .returning();

            if (!updatedItem) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Action item not found",
                });
            }

            return updatedItem;
        }),

    // (Re)generates the action items of a completed meeting in the background.
    generate: protectedProcedure
        .input(z.object({ meetingId: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const [existingMeeting] = await db
                .select({ id: meetings.id })
                .from(meetings)
                .where(
                    and(
                        eq(meetings.id, input.meetingId),
                        eq(meetings.userId, ctx.auth.user.id),
                        eq(meetings.status, "completed"),
                    )
                );

            if (!existingMeeting) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Action items can only be generated for completed meetings",
                });
            }

            await inngest.send({
                name: "meetings/action-items",
                data: { meetingId: existingMeeting.id },
            });

            return { status: "generating" as const };
        }),

    // Most recent open (not completed) items across all meetings, for the home page.
    getOpen: protectedProcedure
        .input(z.object({ limit: z.number().min(1).max(20).default(5) }))
        .query(async ({ ctx, input }) => {
            return db
                .select({
                    id: actionItems.id,
                    text: actionItems.text,
                    completed: actionItems.completed,
                    meetingId: meetings.id,
                    meetingName: meetings.name,
                })
                .from(actionItems)
                .innerJoin(meetings, eq(actionItems.meetingId, meetings.id))
                .where(
                    and(
                        eq(actionItems.userId, ctx.auth.user.id),
                        eq(actionItems.completed, false),
                    )
                )
                .orderBy(desc(actionItems.createdAt), actionItems.id)
                .limit(input.limit);
        }),
});
