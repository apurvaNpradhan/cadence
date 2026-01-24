import {
	CreateProjectStatusSchema,
	SelectProjectStatusSchema,
	UpdateProjectStatusSchema,
} from "@cadence/db/lib/zod-validators/index";
import z from "zod";

export const CreateProjectStatusInput = CreateProjectStatusSchema.pick({
	name: true,
	description: true,
	colorCode: true,
	type: true,
});

export type CreateProjectStatusInput = z.infer<typeof CreateProjectStatusInput>;

export const ProjectStatus = SelectProjectStatusSchema.pick({
	publicId: true,
	name: true,
	position: true,
	description: true,
	colorCode: true,
	type: true,
}).transform((o) => ({
	name: o.name,
	position: o.position,
	description: o.description,
	colorCode: o.colorCode,
	type: o.type,
}));

export type ProjectStatus = z.infer<typeof ProjectStatus>;

export const UpdateProjectStatusInput = UpdateProjectStatusSchema.pick({
	name: true,
	position: true,
	description: true,
	colorCode: true,
}).extend({
	publicId: z.string(),
});
export type UpdateProjectStatusInput = z.infer<typeof UpdateProjectStatusInput>;
