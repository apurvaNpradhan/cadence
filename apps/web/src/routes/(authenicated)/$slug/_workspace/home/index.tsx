import { createFileRoute } from "@tanstack/react-router";
import { SidebarTrigger } from "@/components/ui/sidebar";
export const Route = createFileRoute("/(authenicated)/$slug/_workspace/home/")({
	component: RouteComponent,
	beforeLoad({ context }) {
		const { workspace } = context;
		return { workspace };
	},
});

import { TeleportHeader } from "@/components/layout/header-context";
import { useWorkspaceConfig } from "@/features/workspaces/components/hooks/use-workspace";

function RouteComponent() {
	const { data: config, isPending } = useWorkspaceConfig();
	return (
		<>
			<TeleportHeader>
				<Header />
			</TeleportHeader>
			<h1>Home</h1>
		</>
	);
}
function Header() {
	return (
		<div className="flex w-full flex-row items-center justify-between border-b px-2 py-1">
			<div className="flex items-center gap-2">
				<SidebarTrigger />
				<span className="font-semibold text-sm">Home</span>
			</div>
		</div>
	);
}

function _getGreeting() {
	const hour = new Date().getHours();
	if (hour < 12) return "Good Morning";
	if (hour < 18) return "Good Afternoon";
	return "Good Evening";
}
