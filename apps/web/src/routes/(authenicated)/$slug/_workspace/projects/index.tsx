import { createFileRoute, Link } from "@tanstack/react-router";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";

export const Route = createFileRoute(
	"/(authenicated)/$slug/_workspace/projects/",
)({
	component: RouteComponent,
	head: () => {
		return {
			meta: [
				{
					title: "Projects",
				},
				{
					name: "description",
					content: "All my projects",
				},
			],
		};
	},
});

import { TeleportHeader } from "@/components/layout/header-context";
import { useProjects } from "@/features/projects/hooks/use-project";

function RouteComponent() {
	const { data } = useProjects();
	const { slug } = Route.useParams();
	return (
		<>
			<TeleportHeader>
				<Header />
			</TeleportHeader>
			<div className="container">
				<span className="font-bold text-3xl">Projects</span>
				<div className="flex flex-col gap-2">
					{data?.map((project) => (
						<Link
							to={"/$slug/projects/$id"}
							params={{ id: project.publicId, slug: slug }}
							key={project.publicId}
						>
							{project.name}
						</Link>
					))}
				</div>
			</div>
		</>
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
