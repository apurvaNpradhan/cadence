import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import z from "zod";
import {
	CONTENT_TYPES,
	labels,
	projectLabelMappings,
} from "../../schema/label";

export const SelectLabelSchema = createSelectSchema(labels).omit({
	organizationId: true,
	deletedBy: true,
});

export const CreateLabelSchema = createInsertSchema(labels, {
	name: z.string().min(1).max(255),
	colorCode: z.string().min(6).max(255),
	contentType: z.enum(CONTENT_TYPES),
}).omit({
	id: true,
	deletedBy: true,
	createdAt: true,
	updatedAt: true,
	deletedAt: true,
});

export const UpdateLabelSchema = createUpdateSchema(labels, {
	name: z.string().min(1).max(255).optional(),
	colorCode: z.string().min(6).max(255).optional(),
}).omit({
	id: true,
	organizationId: true,
	contentType: true,
	createdBy: true,
	deletedBy: true,
	createdAt: true,
	deletedAt: true,
});

export const SelectProjectLabelMappingSchema =
	createSelectSchema(projectLabelMappings);

export const CreateProjectLabelMappingSchema = createInsertSchema(
	projectLabelMappings,
	{
		projectId: z.bigint(),
		labelId: z.uuid(),
	},
);
