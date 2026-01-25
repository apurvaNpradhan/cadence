import { labelRepo } from "@cadence/db/repository/label.repo";
import { projectRepo } from "@cadence/db/repository/project.repo";
import { z } from "zod";
import { workspaceProcedure } from "..";
import { CreateLabelInput, UpdateLabelInput } from "../lib/validators";

export const labelRouter = {
	all: workspaceProcedure.handler(async ({ context }) => {
		return await labelRepo.getAll(context.db, {
			organizationId: context.workspace.id,
		});
	}),

	createProjectLabel: workspaceProcedure
		.input(CreateLabelInput)
		.handler(async ({ context, input }) => {
			const [result] = await labelRepo.create(context.db, {
				input: {
					...input,
					organizationId: context.workspace.id,
					contentType: "project",
					createdBy: context.session.user.id,
				},
			});
			return result;
		}),

	createTaskLabel: workspaceProcedure
		.input(CreateLabelInput)
		.handler(async ({ context, input }) => {
			const [result] = await labelRepo.create(context.db, {
				input: {
					...input,
					organizationId: context.workspace.id,
					contentType: "task",
					createdBy: context.session.user.id,
				},
			});
			return result;
		}),

	update: workspaceProcedure
		.input(UpdateLabelInput)
		.handler(async ({ context, input }) => {
			const [result] = await labelRepo.update(context.db, {
				id: input.labelId,
				input,
			});
			return result;
		}),

	delete: workspaceProcedure
		.input(z.object({ labelId: z.string() }))
		.handler(async ({ context, input }) => {
			return await labelRepo.delete(context.db, {
				id: input.labelId,
			});
		}),

	setProjectLabels: workspaceProcedure
		.input(
			z.object({
				projectPublicId: z.string(),
				labelIds: z.array(z.string()),
			}),
		)
		.errors({
			PROJECT_NOT_FOUND: {
				status: 404,
				message: "Project not found",
				data: z.object({
					projectPublicId: z.string(),
				}),
			},
		})
		.handler(async ({ context, input, errors }) => {
			const projectId = await projectRepo.getIdByPublicId(context.db, {
				publicId: input.projectPublicId,
			});

			if (!projectId) {
				throw errors.PROJECT_NOT_FOUND({
					data: {
						projectPublicId: input.projectPublicId,
					},
				});
			}

			await labelRepo.setProjectLabels(context.db, {
				projectId,
				labelIds: input.labelIds,
			});

			return { success: true };
		}),
};
