import { IconDotsVertical, IconPlus, IconTrash } from "@tabler/icons-react";
import {
	createFileRoute,
	Outlet,
	useLoaderData,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import MainLayout from "@/components/layout/app-layout";
import { RenderIcon } from "@/components/selectors/icon-and-color-select";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { PrioritySelector } from "@/features/projects/components/priority-selector";
import { StatusSelector } from "@/features/projects/components/status-selector";
import { useProject } from "@/features/projects/hooks/use-project";
import { useModal } from "@/stores/modal.store";

export const Route = createFileRoute("/(authenicated)/$slug/projects/$id")({
	component: RouteComponent,
	loader: async ({ context, params }) => {
		const { queryClient, orpc } = context;
		const projects = await queryClient.ensureQueryData(
			orpc.project.byId.queryOptions({
				input: { projectPublicId: params.id },
			}),
		);
		return {
			projects,
		};
	},
	pendingComponent: ProjectPending,
});

function ProjectPending() {
	return (
		<MainLayout
			headersNumber={2}
			header={
				<div className="flex w-full flex-col gap-2">
					<div className="flex h-12 w-full items-center border-b px-4">
						<Skeleton className="h-6 w-32" />
					</div>
					<div className="flex h-10 w-full items-center border-b px-4">
						<div className="flex gap-4">
							<Skeleton className="h-4 w-20" />
							<Skeleton className="h-4 w-20" />
							<Skeleton className="h-4 w-20" />
						</div>
					</div>
				</div>
			}
		>
			<div className="container flex flex-col gap-4">
				<div className="mt-10 flex flex-row items-center gap-4">
					<Skeleton className="h-12 w-12 rounded-lg" />
					<Skeleton className="h-10 w-64" />
				</div>
				<div className="mt-5 flex flex-col gap-2">
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-[90%]" />
				</div>
			</div>
		</MainLayout>
	);
}

function RouteComponent() {
	const { id, slug } = Route.useParams();
	const { data: project } = useProject(id);
	const location = useLocation();

	if (!project) return <div>Project not found</div>;

	const tabs = [
		{ name: "Overview", to: "/$slug/projects/$id/overview" },
		{ name: "Tasks", to: "/$slug/projects/$id/tasks" },
		{ name: "Notes", to: "/$slug/projects/$id/notes" },
		{ name: "Calendar", to: "/$slug/projects/$id/calendar" },
	];

	const activeTab =
		tabs.find((tab) =>
			location.pathname.includes(
				tab.to.replace("/$slug", `/${slug}`).replace("/$id", `/${id}`),
			),
		) || tabs[0];

	function Header({
		data,
	}: {
		data: NonNullable<ReturnType<typeof useProject>["data"]>;
	}) {
		const navigate = useNavigate();
		const { workspace } = useLoaderData({ from: "/(authenicated)/$slug" });
		const { open } = useModal();

		return (
			<div className="flex w-full flex-col gap-2">
				<div className="flex w-full flex-row items-center justify-between px-2 py-1">
					<div className="flex flex-1 items-center gap-2">
						<SidebarTrigger />
						<div className="flex flex-1 items-center justify-between">
							<div className="flex cursor-pointer items-center gap-2">
								<div className="flex items-center gap-2">
									<RenderIcon
										icon={data.icon}
										color={data.colorCode}
										size={15}
									/>
									<span className="font-semibold text-xs">{data.name}</span>
									<DropdownMenu>
										<DropdownMenuTrigger>
											<Button
												variant="ghost"
												size="icon-sm"
												className="gap-1 font-medium"
											>
												<IconDotsVertical />
											</Button>
										</DropdownMenuTrigger>
										<DropdownMenuContent align="end" className="w-[200px]">
											<DropdownMenuItem
												className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
												onClick={() => {
													open({
														type: "DELETE_PROJECT",
														data: {
															project,
														},
													});
												}}
											>
												<IconTrash className="mr-2 h-4 w-4" />
												Delete Project
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							</div>
						</div>
					</div>
				</div>
				<div className="flex w-full flex-row items-center justify-between border-b px-2">
					<Tabs
						className="mr-4"
						value={activeTab.to}
						onValueChange={(val) => {
							navigate({ to: val, params: { slug, id } });
						}}
					>
						<TabsList className="border-none bg-transparent" variant={"line"}>
							{tabs.map((tab) => (
								<TabsTrigger
									key={tab.to}
									value={tab.to}
									className="data-[state=active]:bg-muted/50 data-[state=active]:shadow-none"
								>
									{tab.name}
								</TabsTrigger>
							))}
						</TabsList>
					</Tabs>
				</div>
			</div>
		);
	}

	return (
		<MainLayout headersNumber={2} header={<Header data={project} />}>
			<div className="flex-1 transition-opacity duration-300">
				<Outlet />
			</div>
		</MainLayout>
	);
}
