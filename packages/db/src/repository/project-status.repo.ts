import { DEFAULT_PROJECT_STATUSES } from "@cadence/shared/constants";
import { desc, eq } from "drizzle-orm";
import type z from "zod";
import type { DB, dbClient } from "..";
import type {
	CreateProjectStatusSchema,
	UpdateProjectStatusSchema,
} from "../lib/zod-validators";
import { projectStatuses } from "../schema/project-status";

export const projectStatusRepo = {
	getAll: async (db: DB, args: { organizationId: string }) => {
		return await db.query.projectStatuses.findMany({
			columns: {
				id: true,
				name: true,
				description: true,
				colorCode: true,
				type: true,
				position: true,
				createdAt: true,
				updatedAt: true,
			},
			where: eq(projectStatuses.organizationId, args.organizationId),
			orderBy: desc(projectStatuses.position),
		});
	},

	getIdByPublicId: async (db: DB, args: { publicId: string }) => {
		const result = await db
			.select({ id: projectStatuses.id })
			.from(projectStatuses)
			.where(eq(projectStatuses.publicId, args.publicId))
			.limit(1);

		return result[0]?.id ?? null;
	},

	create: async (
		db: DB,
		args: { input: z.infer<typeof CreateProjectStatusSchema> },
	) => {
		return await db
			.insert(projectStatuses)
			.values(args.input)
			.returning({ id: projectStatuses.id });
	},

	createDefaults: async (
		db: DB,
		args: { organizationId: string; userId: string },
	) => {
		return await db
			.insert(projectStatuses)
			.values(
				DEFAULT_PROJECT_STATUSES.map((status) => ({
					...status,
					organizationId: args.organizationId,
					createdBy: args.userId,
				})),
			)
			.returning({ id: projectStatuses.id });
	},

	getLastPosition: async (db: DB, args: { organizationId: string }) => {
		const result = await db
			.select({ position: projectStatuses.position })
			.from(projectStatuses)
			.where(eq(projectStatuses.organizationId, args.organizationId))
			.orderBy(desc(projectStatuses.position))
			.limit(1);

		return result[0]?.position ?? null;
	},

	update: async (
		db: DB,
		args: {
			id: bigint;
			input: z.infer<typeof UpdateProjectStatusSchema>;
		},
	) => {
		return await db
			.update(projectStatuses)
			.set(args.input)
			.where(eq(projectStatuses.id, args.id))
			.returning({ id: projectStatuses.id });
	},

	delete: async (db: DB, args: { id: bigint }) => {
		return await db
			.delete(projectStatuses)
			.where(eq(projectStatuses.id, args.id))
			.returning({ id: projectStatuses.id });
	},
};
