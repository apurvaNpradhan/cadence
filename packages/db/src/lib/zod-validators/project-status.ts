import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import z from "zod";
import {
	projectStatuses,
	projectStatusesTypes,
} from "../../schema/project-statuses";
import { NameSchema, OptionalNameSchema } from "./common";

export const SelectProjectStatusSchema = createSelectSchema(
	projectStatuses,
).omit({
	id: true,
	organizationId: true,
});

export const CreateProjectStatusSchema = createInsertSchema(projectStatuses, {
	name: NameSchema({
		minLength: 3,
		maxLength: 255,
		minWarning: "Status name required",
		maxWarning: "Status name must be at most 255 characters long",
	}),
	description: z.string().max(500).nullish(),
	colorCode: z.string().min(6).max(7),
	type: z.enum(projectStatusesTypes),
	position: z.string().min(1).max(255).default("a0"),
}).omit({
	createdAt: true,
	updatedAt: true,
	deletedAt: true,
});

export const UpdateProjectStatusSchema = createUpdateSchema(projectStatuses, {
	name: OptionalNameSchema({
		minLength: 3,
		maxLength: 255,
		minWarning: "Status name required",
		maxWarning: "Status name must be at most 255 characters long",
	}),
}).omit({
	publicId: true,
	organizationId: true,
	type: true,
	createdBy: true,
	createdAt: true,
	deletedAt: true,
});
