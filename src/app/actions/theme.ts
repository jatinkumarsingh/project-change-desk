"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function toggleTheme() {
  const store = await cookies();
  const current = store.get("theme")?.value === "dark" ? "dark" : "light";
  const next = current === "dark" ? "light" : "dark";
  store.set("theme", next, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/", "layout");
}
