//Refactor later
import { env } from "@cadence/env/server";
import { neon, neonConfig } from "@neondatabase/serverless";
import type { ExtractTablesWithRelations } from "drizzle-orm";

import {
	drizzle,
	type NeonDatabase,
	type NeonQueryResultHKT,
} from "drizzle-orm/neon-serverless";
import type { PgTransaction } from "drizzle-orm/pg-core";
import ws from "ws";
import * as schema from "./schema";

neonConfig.webSocketConstructor = ws;
neonConfig.poolQueryViaFetch = true;

const _sql = neon(env.DATABASE_URL || "");
export const db = drizzle({ connection: env.DATABASE_URL, ws: ws, schema });
export type dbClient = typeof db;

export type DB =
	| NeonDatabase<typeof schema>
	| PgTransaction<
			NeonQueryResultHKT,
			typeof schema,
			ExtractTablesWithRelations<typeof schema>
	  >;
