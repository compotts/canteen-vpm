import { and, desc, eq } from "drizzle-orm";
import { auditMutation } from "@/server/activity";
import type { OrderInput } from "@/lib/api/history";
import { db } from "@/server/db";
import { activityLogs, orderHistory } from "@/server/db/schema";
import type { OrderRecord } from "@/types/api";

type OrderRow = typeof orderHistory.$inferSelect;

export function formatOrder(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    username: row.username,
    menuDate: row.menuDate,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    items: Array.isArray(row.items) ? row.items : [],
    orderTotal: Number(row.orderTotal),
  };
}

export async function getOrderHistory(
  username: string,
): Promise<OrderRecord[]> {
  const rows = await db
    .select()
    .from(orderHistory)
    .where(eq(orderHistory.username, username))
    .orderBy(desc(orderHistory.createdAt));
  return rows.map(formatOrder);
}

function upsertOrder(username: string, input: OrderInput) {
  return db
    .insert(orderHistory)
    .values({
      id: crypto.randomUUID(),
      username,
      menuDate: input.menuDate,
      items: input.items,
      orderTotal: String(input.orderTotal),
    })
    .onConflictDoUpdate({
      target: [orderHistory.username, orderHistory.menuDate],
      set: {
        items: input.items,
        orderTotal: String(input.orderTotal),
        updatedAt: new Date(),
      },
    })
    .returning();
}

export async function saveOrderHistory(
  username: string,
  input: OrderInput,
  request: Request,
  source = "client_history",
): Promise<OrderRecord> {
  const [row] = await auditMutation(
    upsertOrder(username, input),
    {
      username,
      category: "orders",
      action: "history_save",
      target: input.menuDate,
      details: { ...input, source },
    },
    request,
  );
  return formatOrder(row);
}

export async function persistSubmittedOrder(
  username: string,
  input: OrderInput,
  activity: Pick<typeof activityLogs.$inferSelect, "id" | "details">,
): Promise<OrderRecord | null> {
  const mutation = input.items.length
    ? upsertOrder(username, input)
    : db
        .delete(orderHistory)
        .where(
          and(
            eq(orderHistory.username, username),
            eq(orderHistory.menuDate, input.menuDate),
          ),
        )
        .returning();
  const [rows] = await db.batch([
    mutation,
    db
      .update(activityLogs)
      .set({
        status: "success",
        details: { ...activity.details, historySaved: true },
      })
      .where(eq(activityLogs.id, activity.id)),
  ]);
  return input.items.length ? formatOrder(rows[0]) : null;
}
