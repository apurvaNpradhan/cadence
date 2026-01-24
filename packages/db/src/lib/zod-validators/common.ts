import z from "zod";

export function NameSchema({
	minLength,
	maxLength,
	minWarning,
	maxWarning,
}: {
	minLength?: number;
	maxLength?: number;
	minWarning?: string;
	maxWarning?: string;
}) {
	return z
		.string()
		.min(
			minLength ?? 3,
			minWarning ?? "Name must be at least 3 characters long",
		)
		.max(
			maxLength ?? 255,
			maxWarning ?? "Name must be at most 255 characters long",
		);
}

export function OptionalNameSchema({
	minLength,
	maxLength,
	minWarning,
	maxWarning,
}: {
	minLength?: number;
	maxLength?: number;
	minWarning?: string;
	maxWarning?: string;
}) {
	return z
		.string()
		.min(
			minLength ?? 3,
			minWarning ?? "Name must be at least 3 characters long",
		)
		.max(
			maxLength ?? 255,
			maxWarning ?? "Name must be at most 255 characters long",
		)
		.optional();
}
