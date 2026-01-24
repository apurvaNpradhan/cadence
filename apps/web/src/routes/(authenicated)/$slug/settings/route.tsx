import { createFileRoute, Outlet } from "@tanstack/react-router";
import SettingLayout from "@/components/layout/setting-layout";

export const Route = createFileRoute("/(authenicated)/$slug/settings")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<SettingLayout>
			<Outlet />
		</SettingLayout>
	);
}
