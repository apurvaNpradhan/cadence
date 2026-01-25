import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { orpc, queryClient } from "@/utils/orpc";

export const useProjects = () => {
	return useSuspenseQuery(orpc.project.all.queryOptions());
};

export const useProject = (projectId: string) => {
	return useSuspenseQuery(
		orpc.project.byId.queryOptions({
			input: { projectPublicId: projectId },
		}),
	);
};

export const useSetProjectLabel = () => {
	return useMutation(
		orpc.label.setProjectLabels.mutationOptions({
			onMutate: async (variables) => {
				const projectKey = orpc.project.byId.queryKey({
					input: { projectPublicId: variables.projectPublicId },
				});
				await queryClient.cancelQueries({ queryKey: projectKey });
				const previousProject = queryClient.getQueryData(projectKey);
				if (previousProject) {
					queryClient.setQueryData(projectKey, (old) => {
						if (!old) return old;
						return {
							...old,
							projectLabelMappings: [
								...(variables?.labelIds?.map((label) => ({
									label: {
										id: label,
									},
								})) || []),
							],
						};
					});
				}
				return { projectKey, previousProject };
			},
		}),
	);
};

export const useUpdateProject = () => {
	return useMutation(
		orpc.project.update.mutationOptions({
			onMutate: async (variables) => {
				const projectKey = orpc.project.byId.queryKey({
					input: { projectPublicId: variables.projectPublicId },
				});

				await queryClient.cancelQueries({ queryKey: projectKey });

				const previousProject = queryClient.getQueryData(projectKey);

				if (previousProject) {
					queryClient.setQueryData(projectKey, (old) => {
						if (!old) return old;

						return {
							...old,
							...variables,
						};
					});
				}

				return { projectKey, previousProject };
			},

			onError: (_err, _variables, context) => {
				if (context?.previousProject) {
					queryClient.setQueryData(context.projectKey, context.previousProject);
				}
			},

			onSuccess: (_data, variables) => {
				queryClient.invalidateQueries({
					queryKey: orpc.project.byId.queryKey({
						input: { projectPublicId: variables.projectPublicId },
					}),
				});
			},
		}),
	);
};
