import { generateKey } from "@cadence/shared/utils";
import * as reactQuery from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { orpc, queryClient } from "@/utils/orpc";

export const useCreateProjectStatus = () => {
	const workspaceQueryOptions =
		orpc.workspace.getWorkspaceConfig.queryOptions();
	return reactQuery.useMutation(
		orpc.projectStatus.create.mutationOptions({
			onMutate: async (variables, context) => {
				await queryClient.cancelQueries(workspaceQueryOptions);
				const previousConfig = queryClient.getQueryData(
					workspaceQueryOptions.queryKey,
				);
				if (previousConfig) {
					queryClient.setQueryData(workspaceQueryOptions.queryKey, (old) => {
						if (!old) return old;

						return {
							...old,
							projectStatuses: [
								...old.projectStatuses,
								{
									name: variables.name,
									colorCode: variables.colorCode,
									type: variables.type,
									position: generateKey(
										old.projectStatuses[old.projectStatuses.length - 1]
											?.position ?? null,
										null,
									),
									description: variables.description || "",
									publicId: `temp-${Date.now()}`,
									createdAt: new Date(),
									updatedAt: new Date(),
								},
							],
						};
					});
				}
				return { previousConfig };
			},
			onError: (err, variables, context) => {
				if (context?.previousConfig) {
					queryClient.setQueryData(
						workspaceQueryOptions.queryKey,
						context.previousConfig,
					);
				}
				toast.error("Failed to create project status");
			},
			onSettled: () => {
				queryClient.invalidateQueries(workspaceQueryOptions);
			},
		}),
	);
};
