import { workspaceRepo } from "@cadence/db/repository/workspace.repo";
import { workspaceProcedure } from "..";

export const workspaceRouter = {
	getWorkspaceConfig: workspaceProcedure.handler(async ({ context }) => {
		const result = await workspaceRepo.getWorkspaceConfig(context.db, {
			organizationId: context.workspace.id,
		});
		return result;
	}),
};
