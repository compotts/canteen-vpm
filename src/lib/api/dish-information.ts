import { apiFetch } from "./client";
import type { DishInformation, DishInformationInput } from "@/lib/allergens";

export function loadDishInformation(admin = false, signal?: AbortSignal) {
  return apiFetch<DishInformation[]>(
    admin ? "/api/admin/dish-information" : "/api/dish-information",
    { cache: "no-store", signal }
  );
}

export function saveDishInformation(input: DishInformationInput) {
  return apiFetch<DishInformation>("/api/admin/dish-information", {
    method: "PUT",
    body: input,
  });
}
