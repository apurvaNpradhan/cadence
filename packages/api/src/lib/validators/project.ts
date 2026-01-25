import {
	CreateProjectSchema,
	UpdateProjectSchema,
} from "@cadence/db/lib/zod-validators/project";
import z from "zod";

export const CreateProjectInput = CreateProjectSchema.pick({
	name: true,
	summary: true,
	priority: true,
	icon: true,
	description: true,
	colorCode: true,
	startDate: true,
	targetDate: true,
}).extend({
	projectStatusPublicId: z.string(),
	labels: z.array(z.object({ labelId: z.string() })).optional(),
});

export type CreateProjectInput = z.infer<typeof CreateProjectInput>;

export const UpdateProjectInput = UpdateProjectSchema.pick({
	name: true,
	summary: true,
	description: true,
	priority: true,
	position: true,
	icon: true,
	colorCode: true,
	startDate: true,
	targetDate: true,
}).extend({
	projectPublicId: z.string(),
	projectStatusPublicId: z.string().optional(),
	labels: z.array(z.object({ labelId: z.string() })).optional(),
});

export type UpdateProjectInput = z.infer<typeof UpdateProjectInput>;
