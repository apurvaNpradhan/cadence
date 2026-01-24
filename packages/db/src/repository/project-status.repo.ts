import { DEFAULT_PROJECT_STATUSES } from "@cadence/shared/constants";
import { desc, eq } from "drizzle-orm";
import type z from "zod";
import type { dbClient } from "..";
import type { CreateProjectStatusSchema } from "../lib/zod-validators";
import { projectStatuses } from "../schema/project-statuses";

export const projectStatusRepo = {
	getAll: async (db: dbClient, args: { organizationId: string }) => {
		const result = await db.query.projectStatuses.findMany({
			columns: {
				publicId: true,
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
		return result;
	},
	create: async (
		db: dbClient,
		args: {
			input: z.infer<typeof CreateProjectStatusSchema>;
		},
	) => {
		const { input } = args;
		return await db.insert(projectStatuses).values(input).returning({
			id: projectStatuses.publicId,
		});
	},
	createDefaults: async (
		db: dbClient,
		args: {
			organizationId: string;
			userId: string;
		},
	) => {
		const result = await db
			.insert(projectStatuses)
			.values(
				DEFAULT_PROJECT_STATUSES.map((status) => ({
					...status,
					organizationId: args.organizationId,
					createdBy: args.userId,
				})),
			)
			.returning({
				id: projectStatuses.publicId,
			});

		return result;
	},
	getLastPosition: async (db: dbClient, args: { workspaceId: string }) => {
		const result = await db
			.select({
				position: projectStatuses.position,
			})
			.from(projectStatuses)
			.where(eq(projectStatuses.organizationId, args.workspaceId))
			.orderBy(desc(projectStatuses.position))
			.limit(1);
		return result[0]?.position ?? null;
	},
	update: async (
		db: dbClient,
		args: {
			publicId: string;
			input: Partial<z.infer<typeof CreateProjectStatusSchema>>;
		},
	) => {
		return await db
			.update(projectStatuses)
			.set(args.input)
			.where(eq(projectStatuses.publicId, args.publicId))
			.returning({
				id: projectStatuses.publicId,
			});
	},
	delete: async (db: dbClient, args: { publicId: string }) => {
		return await db
			.delete(projectStatuses)
			.where(eq(projectStatuses.publicId, args.publicId))
			.returning({
				id: projectStatuses.publicId,
			});
	},
};
