import { relations } from "drizzle-orm";
import {
	account,
	invitation,
	member,
	organization,
	session,
	user,
} from "./auth";
import { labels, projectLabelMappings } from "./label";
import { projects } from "./project";
import { projectStatuses } from "./project-status";

export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
	members: many(member),
	invitationsSent: many(invitation, {
		relationName: "invitationSentByUser",
	}),
	projects: many(projects, {
		relationName: "projectCreatedByUser",
	}),
	deletedProjects: many(projects, {
		relationName: "projectDeletedByUser",
	}),
	projectStatuses: many(projectStatuses, {
		relationName: "projectStatusCreatedByUser",
	}),
	deletedProjectStatuses: many(projectStatuses, {
		relationName: "projectStatusDeletedByUser",
	}),
	labels: many(labels, {
		relationName: "labelCreatedByUser",
	}),
	deletedLabels: many(labels, {
		relationName: "labelDeletedByUser",
	}),
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id],
	}),
	activeOrganization: one(organization, {
		fields: [session.activeOrganizationId],
		references: [organization.id],
	}),
}));

export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id],
	}),
}));

export const organizationRelations = relations(organization, ({ many }) => ({
	members: many(member),
	invitations: many(invitation),
	projectStatuses: many(projectStatuses),
	labels: many(labels),
	projects: many(projects),
}));

export const memberRelations = relations(member, ({ one }) => ({
	organization: one(organization, {
		fields: [member.organizationId],
		references: [organization.id],
	}),
	user: one(user, {
		fields: [member.userId],
		references: [user.id],
	}),
}));

export const invitationRelations = relations(invitation, ({ one }) => ({
	organization: one(organization, {
		fields: [invitation.organizationId],
		references: [organization.id],
	}),
	inviter: one(user, {
		fields: [invitation.inviterId],
		references: [user.id],
		relationName: "invitationSentByUser",
	}),
}));

export const projectStatusesRelations = relations(
	projectStatuses,
	({ one, many }) => ({
		organization: one(organization, {
			fields: [projectStatuses.organizationId],
			references: [organization.id],
		}),
		createdBy: one(user, {
			fields: [projectStatuses.createdBy],
			references: [user.id],
			relationName: "projectStatusCreatedByUser",
		}),
		deletedBy: one(user, {
			fields: [projectStatuses.deletedBy],
			references: [user.id],
			relationName: "projectStatusDeletedByUser",
		}),
		projects: many(projects),
	}),
);

export const labelRelations = relations(labels, ({ one, many }) => ({
	projectLabelMappings: many(projectLabelMappings),
	organization: one(organization, {
		fields: [labels.organizationId],
		references: [organization.id],
	}),
	createdBy: one(user, {
		fields: [labels.createdBy],
		references: [user.id],
		relationName: "labelCreatedByUser",
	}),
	deletedBy: one(user, {
		fields: [labels.deletedBy],
		references: [user.id],
		relationName: "labelDeletedByUser",
	}),
}));

export const projectLabelMappingsRelations = relations(
	projectLabelMappings,
	({ one }) => ({
		project: one(projects, {
			fields: [projectLabelMappings.projectId],
			references: [projects.id],
		}),
		label: one(labels, {
			fields: [projectLabelMappings.labelId],
			references: [labels.id],
		}),
	}),
);

export const projectRelations = relations(projects, ({ one, many }) => ({
	organization: one(organization, {
		fields: [projects.organizationId],
		references: [organization.id],
	}),
	deletedBy: one(user, {
		fields: [projects.deletedBy],
		references: [user.id],
		relationName: "projectDeletedByUser",
	}),
	createdBy: one(user, {
		fields: [projects.createdBy],
		references: [user.id],
		relationName: "projectCreatedByUser",
	}),
	projectStatus: one(projectStatuses, {
		fields: [projects.statusId],
		references: [projectStatuses.id],
	}),
	projectLabelMappings: many(projectLabelMappings),
	parent: one(projects, {
		fields: [projects.parentId],
		references: [projects.id],
		relationName: "projectParent",
	}),
	children: many(projects, {
		relationName: "projectParent",
	}),
}));
