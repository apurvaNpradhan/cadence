import { and, eq } from "drizzle-orm";
import { db } from "..";
import { member } from "../schema";

export const getMember = async (userId: string) => {
	const result = await db.query.member.findFirst({
		where: eq(member.userId, userId),
		with: {
			organization: {
				columns: {
					id: true,
					slug: true,
				},
			},
		},
	});
	return result;
};

export const getMemberByOrganizationId = async (
	userId: string,
	organizationId: string,
) => {
	const result = await db.query.member.findFirst({
		where: and(
			eq(member.userId, userId),
			eq(member.organizationId, organizationId),
		),
		with: {
			organization: {
				columns: {
					id: true,
					slug: true,
				},
			},
		},
	});
	return result;
};
