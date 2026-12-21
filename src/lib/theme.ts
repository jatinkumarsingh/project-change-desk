import { cookies } from "next/headers";

export type Theme = "light" | "dark";

export async function getTheme(): Promise<Theme> {
  const store = await cookies();
  const t = store.get("theme")?.value;
  return t === "dark" ? "dark" : "light";
}
