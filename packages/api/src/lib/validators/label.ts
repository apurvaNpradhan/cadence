import {
	CreateLabelSchema,
	UpdateLabelSchema,
} from "@cadence/db/lib/zod-validators/label";
import z from "zod";

export const CreateLabelInput = CreateLabelSchema.pick({
	name: true,
	colorCode: true,
});

export type CreateLabelInput = z.infer<typeof CreateLabelInput>;

export const UpdateLabelInput = UpdateLabelSchema.pick({
	name: true,
	colorCode: true,
}).extend({
	labelId: z.string(),
});

export type UpdateLabelInput = z.infer<typeof UpdateLabelInput>;
