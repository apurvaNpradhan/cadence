import { sql } from "drizzle-orm";
import {
	bigint,
	index,
	pgEnum,
	pgTable,
	primaryKey,
	uuid,
	varchar,
} from "drizzle-orm/pg-core";
import { timestamps } from "../utils/timestamps";
import { organization, user } from "./auth";
import { projects } from "./project";
export const contentType = ["project", "task"] as const;

export const CONTENT_TYPES = ["project", "task"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export const contentTypeEnum = pgEnum("content_type", CONTENT_TYPES);

export const labels = pgTable("label", {
	id: uuid("id").notNull().default(sql`uuid_generate_v7()`).primaryKey(),
	organizationId: uuid("organization_id")
		.notNull()
		.references(() => organization.id, { onDelete: "cascade" }),
	contentType: contentTypeEnum("content_type").notNull(),
	name: varchar("name", { length: 255 }).notNull(),
	colorCode: varchar("color_code", { length: 255 }).notNull(),
	createdBy: uuid("created_by")
		.notNull()
		.references(() => user.id),
	deletedBy: uuid("deleted_by").references(() => user.id, {
		onDelete: "set null",
	}),
	...timestamps,
});

export const projectLabelMappings = pgTable(
	"project_label_mappings",
	{
		projectId: bigint("project_id", { mode: "bigint" })
			.notNull()
			.references(() => projects.id, { onDelete: "cascade" }),
		labelId: uuid("label_id")
			.notNull()
			.references(() => labels.id, { onDelete: "cascade" }),
	},
	(t) => ({
		pk: primaryKey({ columns: [t.projectId, t.labelId] }),
		projectIdx: index("project_label_mappings_projectId_idx").on(t.projectId),
		labelIdx: index("project_label_mappings_labelId_idx").on(t.labelId),
	}),
);
/* export const taskLabelMappings = pgTable(
	"task_label_mappings",
	{
		taskId: bigint("task_id", { mode: "bigint" })
			.notNull()
			.references(() => tasks.id, { onDelete: "cascade" }),
		labelId: uuid("label_id")
			.notNull()
			.references(() => labels.id, { onDelete: "cascade" }),
	},
	(t) => [
		index("task_label_mappings_taskId_idx").on(t.taskId),
		index("task_label_mappings_labelId_idx").on(t.labelId),
	],
) 
 */
