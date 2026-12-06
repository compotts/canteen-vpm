import type { Menu } from "@/lib/valgykla/types";
import type { OrderItem, OrderRecord } from "@/types/api";

export function portionGrams(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const parts = value
    .trim()
    .toLowerCase()
    .split(/\s*[+/]\s*/);
  const unit = parts.at(-1)?.match(/(kg|кг|g|г)\s*$/)?.[1] ?? "g";
  let total = 0;
  for (const part of parts) {
    const match = part.match(/^(\d+(?:[.,]\d+)?)\s*(kg|кг|g|г)?$/);
    if (!match) return null;
    const selectedUnit = match[2] ?? unit;
    total +=
      Number(match[1].replace(",", ".")) *
      (selectedUnit === "kg" || selectedUnit === "кг" ? 1000 : 1);
  }
  return Number.isFinite(total) && total > 0 ? total : null;
}

export function buildSubmittedOrder(
  menu: Menu,
  quantities: Record<string, string>
) {
  const items: OrderItem[] = menu.sections.flatMap((section) =>
    section.items.flatMap((item) => {
      const quantity = Number(quantities[item.id] ?? "");
      if (!Number.isFinite(quantity) || quantity <= 0) return [];
      return [
        {
          id: item.id,
          name: item.name,
          weight: item.weight ?? "",
          quantity,
          pricePerUnit: item.price,
          totalPrice: Math.round(item.price * quantity * 100) / 100,
        },
      ];
    })
  );
  return {
    menuDate: menu.date,
    items,
    orderTotal:
      Math.round(items.reduce((sum, item) => sum + item.totalPrice, 0) * 100) /
      100,
  };
}

export function savedOrderCart(
  order: OrderRecord | undefined
): Record<string, number> {
  return Object.fromEntries(
    (order?.items ?? [])
      .filter((item) => Number.isFinite(item.quantity) && item.quantity > 0)
      .map((item) => [`menu-${order?.menuDate}-${item.id}`, item.quantity])
  );
}

export function mergeOrderHistory(
  loaded: OrderRecord[],
  current: OrderRecord[],
  changed: ReadonlySet<string>
): OrderRecord[] {
  return [
    ...current.filter((order) => changed.has(order.menuDate)),
    ...loaded.filter((order) => !changed.has(order.menuDate)),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function sameOrderQuantities(
  current: Record<string, number>,
  saved: Record<string, number>
): boolean {
  const positive = (cart: Record<string, number>) =>
    Object.entries(cart).filter(
      ([, quantity]) => Number.isFinite(quantity) && quantity > 0
    );
  const left = positive(current);
  const right = positive(saved);
  return (
    left.length === right.length &&
    left.every(([id, quantity]) => saved[id] === quantity)
  );
}
