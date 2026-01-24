import { createFileRoute, Outlet } from "@tanstack/react-router";
import MainLayout from "@/components/layout/app-layout";

export const Route = createFileRoute("/(authenicated)/$slug/_workspace")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<MainLayout>
			<Outlet />
		</MainLayout>
	);
}
