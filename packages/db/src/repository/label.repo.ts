import { eq } from "drizzle-orm";
import type z from "zod";
import type { DB } from "..";
import type {
	CreateLabelSchema,
	UpdateLabelSchema,
} from "../lib/zod-validators/label";
import {
	type ContentType,
	labels,
	projectLabelMappings,
} from "../schema/label";

export const labelRepo = {
	getAll: async (db: DB, args: { organizationId: string }) => {
		return await db.query.labels.findMany({
			where: eq(labels.organizationId, args.organizationId),
		});
	},

	create: async (
		db: DB,
		args: { input: z.infer<typeof CreateLabelSchema> },
	) => {
		return await db
			.insert(labels)
			.values(args.input)
			.returning({ id: labels.id });
	},
	setProjectLabels: async (
		db: DB,
		args: {
			projectId: bigint;
			labelIds: string[];
		},
	) => {
		await db.transaction(async (tx) => {
			await tx
				.delete(projectLabelMappings)
				.where(eq(projectLabelMappings.projectId, args.projectId));

			if (args.labelIds.length > 0) {
				await tx.insert(projectLabelMappings).values(
					args.labelIds.map((labelId) => ({
						projectId: args.projectId,
						labelId,
					})),
				);
			}
		});
	},
	update: async (
		db: DB,
		args: {
			id: string;
			input: z.infer<typeof UpdateLabelSchema>;
		},
	) => {
		return await db
			.update(labels)
			.set(args.input)
			.where(eq(labels.id, args.id))
			.returning({ id: labels.id });
	},

	delete: async (db: DB, args: { id: string }) => {
		return await db
			.delete(labels)
			.where(eq(labels.id, args.id))
			.returning({ id: labels.id });
	},
	createDefaultLabels: async (
		db: DB,
		args: { organizationId: string; userId: string },
	) => {
		const defaultProjectLabels = [
			{
				name: "Frontend",
				colorCode: "#59C2FF",
				contentType: "project" as const,
			},
			{
				name: "Backend",
				colorCode: "#C2D94C",
				contentType: "project" as const,
			},
			{ name: "Design", colorCode: "#FF7EB6", contentType: "project" as const },
			{ name: "Bug", colorCode: "#FF595E", contentType: "project" as const },
			{
				name: "Feature",
				colorCode: "#9ADF7F",
				contentType: "project" as const,
			},
		];

		const allDefaults = [...defaultProjectLabels];
		const labelInputs = allDefaults.map((l) => ({
			...l,
			organizationId: args.organizationId,
			createdBy: args.userId,
		}));

		return await db.transaction(async (tx) => {
			return await bulkCreate(tx, { items: labelInputs });
		});
	},
};

const bulkCreate = async (
	db: DB,
	args: {
		items: (z.infer<typeof CreateLabelSchema> & { contentType: ContentType })[];
	},
) => {
	return await db.insert(labels).values(args.items).returning({
		id: labels.id,
		name: labels.name,
	});
};
