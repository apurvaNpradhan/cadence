import { createFileRoute } from "@tanstack/react-router";
import MainLayout from "@/components/layout/app-layout";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";

export const Route = createFileRoute("/(authenicated)/$slug/projects/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<MainLayout header={<Header />}>
			<div className="container">
				<span className="font-bold text-3xl">Projects</span>
			</div>
		</MainLayout>
	);
}

function Header() {
	const _sidebar = useSidebar();
	const _isMobile = useIsMobile();

	return (
		<div className="flex w-full items-center justify-between px-2 py-1">
			<div className="flex w-full items-center gap-2">
				<SidebarTrigger />
				<div>Projects</div>
			</div>
		</div>
	);
}
