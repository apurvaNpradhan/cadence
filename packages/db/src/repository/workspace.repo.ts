import { and, eq } from "drizzle-orm";
import type { dbClient } from "..";
import { organization } from "../schema";

export const workspaceRepo = {
	getWorkspaceConfig: async (
		db: dbClient,
		args: { organizationId: string },
	) => {
		const result = await db.query.organization.findFirst({
			where: and(eq(organization.id, args.organizationId)),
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
			},
		});
		return result;
	},
};
