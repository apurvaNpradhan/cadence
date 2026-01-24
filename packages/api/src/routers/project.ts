import { labelRepo } from "@cadence/db/repository/label.repo";
import { projectRepo } from "@cadence/db/repository/project.repo";
import { projectStatusRepo } from "@cadence/db/repository/project-status.repo";
import { generateKey } from "@cadence/shared/utils";
import { z } from "zod";
import { workspaceProcedure } from "..";
import { CreateProjectInput, UpdateProjectInput } from "../lib/validators";

export const projectRouter = {
	getProjectConfig: workspaceProcedure
		.input(z.object({ projectPublicId: z.string() }))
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
			const project = await projectRepo.getConfig(context.db, {
				publicId: input.projectPublicId,
			});

			if (!project) {
				throw errors.PROJECT_NOT_FOUND({
					data: {
						projectPublicId: input.projectPublicId,
					},
				});
			}

			return project;
		}),

	all: workspaceProcedure.handler(async ({ context }) => {
		return await projectRepo.getAll(context.db, {
			organizationId: context.workspace.id,
		});
	}),

	byId: workspaceProcedure
		.input(z.object({ projectPublicId: z.string() }))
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

			const project = await projectRepo.getById(context.db, {
				id: projectId,
			});

			return project;
		}),

	create: workspaceProcedure
		.input(CreateProjectInput)
		.errors({
			PROJECT_STATUS_NOT_FOUND: {
				status: 404,
				message: "Project status not found",
				data: z.object({
					projectStatusPublicId: z.string(),
				}),
			},
		})
		.handler(async ({ context, input, errors }) => {
			return await context.db.transaction(async (tx) => {
				const statusId = await projectStatusRepo.getIdByPublicId(tx, {
					publicId: input.projectStatusPublicId,
				});

				if (!statusId) {
					throw errors.PROJECT_STATUS_NOT_FOUND({
						data: {
							projectStatusPublicId: input.projectStatusPublicId,
						},
					});
				}

				const lastPosition = await projectRepo.getLastPosition(tx, {
					organizationId: context.workspace.id,
				});
				const position = generateKey(lastPosition, null);

				const [result] = await projectRepo.create(tx, {
					input: {
						...input,
						statusId,
						position,
						organizationId: context.workspace.id,
						createdBy: context.session.user.id,
					},
				});

				if (input.labels && result) {
					await labelRepo.setProjectLabels(tx, {
						projectId: result.id,
						labelIds: input.labels.map((l) => l.labelId),
					});
				}

				return result;
			});
		}),

	update: workspaceProcedure
		.input(UpdateProjectInput)
		.errors({
			PROJECT_NOT_FOUND: {
				status: 404,
				message: "Project not found",
				data: z.object({
					projectPublicId: z.string(),
				}),
			},
			PROJECT_STATUS_NOT_FOUND: {
				status: 404,
				message: "Project status not found",
				data: z.object({
					projectStatusPublicId: z.string(),
				}),
			},
		})
		.handler(async ({ context, input, errors }) => {
			return await context.db.transaction(async (tx) => {
				const projectId = await projectRepo.getIdByPublicId(tx, {
					publicId: input.projectPublicId,
				});

				if (!projectId) {
					throw errors.PROJECT_NOT_FOUND({
						data: {
							projectPublicId: input.projectPublicId,
						},
					});
				}

				let statusId: bigint | null = null;
				if (input.projectStatusPublicId) {
					statusId = await projectStatusRepo.getIdByPublicId(tx, {
						publicId: input.projectStatusPublicId,
					});

					if (!statusId) {
						throw errors.PROJECT_STATUS_NOT_FOUND({
							data: {
								projectStatusPublicId: input.projectStatusPublicId,
							},
						});
					}
				}

				const [result] = await projectRepo.update(tx, {
					id: projectId,
					input: {
						...input,
						statusId: statusId ?? undefined,
					},
				});

				if (input.labels && result) {
					await labelRepo.setProjectLabels(tx, {
						projectId: result.id,
						labelIds: input.labels.map((l) => l.labelId),
					});
				}

				return result;
			});
		}),

	delete: workspaceProcedure
		.input(z.object({ projectPublicId: z.string() }))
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

			return await projectRepo.delete(context.db, {
				id: projectId,
			});
		}),
};
