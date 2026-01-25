import { desc, eq } from "drizzle-orm";
import type z from "zod";
import type { DB } from "..";

import type {
	CreateProjectSchema,
	UpdateProjectSchema,
} from "../lib/zod-validators/project";
import { projects } from "../schema/project";

export const projectRepo = {
	getAll: async (db: DB, args: { organizationId: string }) => {
		return await db.query.projects.findMany({
			where: eq(projects.organizationId, args.organizationId),
			orderBy: desc(projects.position),
		});
	},

	getById: async (db: DB, args: { id: bigint }) => {
		const result = await db.query.projects.findFirst({
			where: eq(projects.id, args.id),
			with: {
				projectStatus: {
					columns: {
						publicId: true,
					},
				},
				projectLabelMappings: {
					columns: {},
					with: {
						label: {
							columns: {
								id: true,
							},
						},
					},
				},
			},
		});
		return result;
	},

	getIdByPublicId: async (db: DB, args: { publicId: string }) => {
		const result = await db
			.select({ id: projects.id })
			.from(projects)
			.where(eq(projects.publicId, args.publicId))
			.limit(1);

		return result[0]?.id ?? null;
	},

	getConfig: async (db: DB, args: { publicId: string }) => {
		return await db.query.projects.findFirst({
			where: eq(projects.publicId, args.publicId),
			with: {
				projectStatus: true,
				projectLabelMappings: {
					with: {
						label: true,
					},
				},
			},
		});
	},

	create: async (
		db: DB,
		args: { input: z.infer<typeof CreateProjectSchema> },
	) => {
		return await db
			.insert(projects)
			.values(args.input)
			.returning({ id: projects.id });
	},

	getLastPosition: async (db: DB, args: { organizationId: string }) => {
		const result = await db
			.select({ position: projects.position })
			.from(projects)
			.where(eq(projects.organizationId, args.organizationId))
			.orderBy(desc(projects.position))
			.limit(1);

		return result[0]?.position ?? null;
	},

	update: async (
		db: DB,
		args: {
			id: bigint;
			input: z.infer<typeof UpdateProjectSchema>;
		},
	) => {
		return await db
			.update(projects)
			.set(args.input)
			.where(eq(projects.id, args.id))
			.returning({ id: projects.id });
	},

	delete: async (db: DB, args: { id: bigint }) => {
		return await db
			.delete(projects)
			.where(eq(projects.id, args.id))
			.returning({ id: projects.id });
	},
};
