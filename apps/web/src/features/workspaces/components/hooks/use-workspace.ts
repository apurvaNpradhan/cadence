import * as reactQuery from "@tanstack/react-query";
import { orpc } from "@/utils/orpc";
export const useWorkspaceConfig = () => {
	return reactQuery.useQuery(orpc.workspace.getWorkspaceConfig.queryOptions());
};
