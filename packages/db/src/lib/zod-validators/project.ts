import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import z from "zod";
import { projects } from "../../schema/project";

export const SelectProjectSchema = createSelectSchema(projects).omit({
	id: true,
	organizationId: true,
	deletedBy: true,
});

export const CreateProjectSchema = createInsertSchema(projects, {
	name: z
		.string()
		.min(1, { message: "Project name is required" })
		.max(255, { message: "Project name is too long" }),
}).omit({
	publicId: true,
	deletedBy: true,
	createdAt: true,
	updatedAt: true,
	deletedAt: true,
});

export const UpdateProjectSchema = createUpdateSchema(projects, {
	name: z
		.string()
		.min(1, { message: "Project name is required" })
		.max(255, { message: "Project name is too long" })
		.optional(),
}).omit({
	publicId: true,
	organizationId: true,
	createdBy: true,
	deletedBy: true,
	createdAt: true,
	deletedAt: true,
});
