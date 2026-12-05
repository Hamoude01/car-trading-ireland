import { getDatabase as connect } from "@netlify/database";
import { drizzle } from "drizzle-orm/netlify-db";
import * as schema from "./schema";

function setupDatabase() {
  return drizzle({ client: connect(), schema });
}

let database: ReturnType<typeof setupDatabase> | undefined;

export function getDatabase() {
  return database ??= setupDatabase();
}
