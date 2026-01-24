import { db } from "@cadence/db";
import { projectStatusRepo } from "@cadence/db/repository/project-status.repo";
import { generateKey } from "@cadence/shared/utils";
import z from "zod";
import { workspaceProcedure } from "..";
import {
	CreateProjectStatusInput,
	UpdateProjectStatusInput,
} from "../lib/validators";

export const projectStatusRouter = {
	create: workspaceProcedure
		.input(CreateProjectStatusInput)
		.handler(async ({ input, context }) => {
			const lastPos = await projectStatusRepo.getLastPosition(db, {
				workspaceId: context.workspace.id,
			});
			return await projectStatusRepo.create(db, {
				input: {
					name: input.name,
					type: input.type,
					organizationId: context.workspace.id,
					description: input.description,
					createdBy: context.session.user.id,
					colorCode: input.colorCode,
					position: generateKey(lastPos, null),
				},
			});
		}),
	update: workspaceProcedure
		.input(UpdateProjectStatusInput)
		.handler(async ({ input }) => {
			const { id, ...rest } = input;
			return await projectStatusRepo.update(db, {
				publicId: id,
				input: rest,
			});
		}),
	delete: workspaceProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ input }) => {
			return await projectStatusRepo.delete(db, {
				publicId: input.id,
			});
		}),
};
