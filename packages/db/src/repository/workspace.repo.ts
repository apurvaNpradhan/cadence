import { eq } from "drizzle-orm";
import type { dbClient } from "..";
import { organization } from "../schema";

export const workspaceRepo = {
	getWorkspaceConfig: async (
		db: dbClient,
		args: { organizationId: string },
	) => {
		const result = await db.query.organization.findFirst({
			where: eq(organization.id, args.organizationId),
			columns: {
				id: true,
				slug: true,
			},
			with: {
				projectStatuses: {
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
				},
				labels: {
					columns: {
						id: true,
						name: true,
						colorCode: true,
						createdAt: true,
						updatedAt: true,
						contentType: true,
					},
				},
			},
		});

		if (!result) return null;

		const projectLabels = [];
		const taskLabels = [];

		for (const label of result.labels) {
			if (label.contentType === "project") {
				projectLabels.push(label);
			}
			if (label.contentType === "task") {
				taskLabels.push(label);
			}
		}

		return {
			id: result.id,
			slug: result.slug,
			projectStatuses: result.projectStatuses,
			labels: {
				project: projectLabels,
				task: taskLabels,
			},
		};
	},
};
