import { ORPCError, os } from "@orpc/server";
import type { Context } from "./context";

export const o = os.$context<Context>();

export const publicProcedure = o;

const requireAuth = o.middleware(async ({ context, next }) => {
	const { session } = context;

	if (!session?.user) {
		throw new ORPCError("UNAUTHORIZED", {
			message: "Authentication required",
		});
	}

	return next({
		context: {
			...context,
			session,
			user: session.user,
		},
	});
});

const requireActiveOrganization = o.middleware(async ({ context, next }) => {
	const { session } = context;
	if (!session?.user) {
		throw new ORPCError("UNAUTHORIZED", {
			message: "Authentication required",
		});
	}
	const activeOrg = session.session.activeOrganization;

	if (!activeOrg?.id) {
		throw new ORPCError("FORBIDDEN", {
			message:
				"No active organization. Please select an organization to continue.",
		});
	}

	return next({
		context: {
			...context,
			session,
			workspace: activeOrg,
		},
	});
});

export const protectedProcedure = publicProcedure.use(requireAuth);

export const workspaceProcedure = protectedProcedure.use(
	requireActiveOrganization,
);

export const middleware = {
	requireAuth,
	requireActiveOrganization,
} as const;
