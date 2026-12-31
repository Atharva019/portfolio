import { cache } from "react";
import postgres from "postgres";
import { defaults } from "./defaults";
import { portfolio, type Portfolio } from "./content";

let connection: ReturnType<typeof postgres> | undefined;
export function db() {
  if (!process.env.DATABASE_URL) throw new Error("Missing DATABASE_URL");
  return connection ??= postgres(process.env.DATABASE_URL, { max: 3, idle_timeout: 20, prepare: false });
}

export function visible(data: Portfolio): Portfolio {
  return { ...data, projects: data.projects.filter(p => p.status === "published") };
}

// Only read the published column while rendering public routes.
export const published = cache(async () => {
  if (!process.env.DATABASE_URL) return visible(defaults);
  const [row] = await db()`select published from portfolio_content`;
  return row.published ? portfolio.parse(row.published) : visible(defaults);
});

export async function draft() {
  const [row] = await db()`select revision, draft from portfolio_content`;
  return { revision: row.revision as number, content: row.draft ? portfolio.parse(row.draft) : defaults };
}
