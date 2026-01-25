import {
	IconCalendar,
	IconCircleCheck,
	IconDots,
	IconFlag,
	IconLabel,
	IconNotes,
	IconTrash,
} from "@tabler/icons-react";
import { useDebouncedCallback } from "@tanstack/react-pacer/debouncer";
import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import TextareaAutosize from "react-textarea-autosize";
import { TeleportHeader } from "@/components/layout/header-context";
import { DateSelector } from "@/components/selectors/date-select";
import { IconAndColorSelector } from "@/components/selectors/icon-and-color-select";
import { LabelSelector } from "@/components/selectors/label-select";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { PrioritySelector } from "@/features/projects/components/priority-selector";
import { StatusSelector } from "@/features/projects/components/status-selector";
import {
	useProject,
	useSetProjectLabel,
	useUpdateProject,
} from "@/features/projects/hooks/use-project";
import { useWorkspaceConfig } from "@/features/workspaces/components/hooks/use-workspace";

export const Route = createFileRoute(
	"/(authenicated)/$slug/_workspace/projects/$id/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { id } = Route.useParams();
	const { data: project } = useProject(id);
	const { data: workspace } = useWorkspaceConfig();
	const update = useUpdateProject();
	const updateLabels = useSetProjectLabel();

	const [name, setName] = React.useState(project?.name ?? "");
	const [summary, setSummary] = React.useState(project?.summary ?? "");
	const [color, setColor] = React.useState(project?.colorCode ?? "");
	const [showProperties, setShowProperties] = React.useState(true);
	const [showDescription, setShowDescription] = React.useState(true);

	React.useEffect(() => {
		if (project) {
			setName(project.name);
			setSummary(project.summary ?? "");
			setColor(project.colorCode);
		}
	}, [project]);

	const debouncedUpdateName = useDebouncedCallback(
		(value: string) => {
			if (!project) return;
			update.mutate({
				projectPublicId: project.publicId,
				name: value,
			});
		},
		{ wait: 600 },
	);

	const debouncedUpdateSummary = useDebouncedCallback(
		(value: string) => {
			if (!project) return;
			update.mutate({
				projectPublicId: project.publicId,
				summary: value,
			});
		},
		{ wait: 600 },
	);

	const debouncedUpdateColor = useDebouncedCallback(
		(value: string) => {
			if (!project) return;
			update.mutate({
				projectPublicId: project.publicId,
				colorCode: value,
			});
		},
		{ wait: 600 },
	);

	if (!project || !workspace) {
		return <div>Project not found</div>;
	}

	return (
		<>
			<TeleportHeader>
				<Header project={project} />
			</TeleportHeader>
			<div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-8">
				<div className="flex items-center justify-between">
					<div className="flex w-full items-center gap-3">
						<IconAndColorSelector
							icon={project.icon}
							onIconChange={(icon) =>
								update.mutate({ projectPublicId: project.publicId, icon: icon })
							}
							color={color}
							onColorChange={(newColor) => {
								setColor(newColor);
								debouncedUpdateColor(newColor);
							}}
						/>
						<TextareaAutosize
							value={name}
							onChange={(e) => {
								setName(e.target.value);
								debouncedUpdateName(e.target.value);
							}}
							placeholder="Project Name"
							className="w-full resize-none bg-transparent px-0 font-semibold text-3xl text-foreground outline-none placeholder:text-muted-foreground"
						/>
					</div>
					<DropdownMenu>
						<DropdownMenuTrigger>
							<Button variant="ghost" size="icon" className="h-8 w-8">
								<IconDots size={20} />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-56">
							<DropdownMenuItem
								onClick={() => setShowProperties(!showProperties)}
							>
								{showProperties ? "Hide properties" : "Show properties"}
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => setShowDescription(!showDescription)}
							>
								{showDescription ? "Hide description" : "Show description"}
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem className="text-destructive focus:bg-destructive focus:text-destructive-foreground">
								<IconTrash size={16} className="mr-2" />
								Delete project
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>

				{showProperties && (
					<div className="grid grid-cols-[140px_1fr] items-start gap-y-2">
						{showDescription && (
							<>
								<div className="flex items-center gap-2 px-2 text-muted-foreground">
									<IconNotes size={16} />
									<span className="text-sm">Summary</span>
								</div>
								<div className="px-2">
									<TextareaAutosize
										value={summary}
										onChange={(e) => {
											setSummary(e.target.value);
											debouncedUpdateSummary(e.target.value);
										}}
										placeholder="Add a summary..."
										className="w-full resize-none bg-transparent px-0 text-foreground text-sm outline-none placeholder:text-muted-foreground"
									/>
								</div>
							</>
						)}

						<div className="flex items-center gap-2 px-2 text-muted-foreground">
							<IconCircleCheck size={16} />
							<span className="text-sm">Status</span>
						</div>
						<div className="px-2">
							<StatusSelector
								project={project}
								variant="soft"
								showLabel={true}
							/>
						</div>

						<div className="flex items-center gap-2 px-2 text-muted-foreground">
							<IconFlag size={16} />
							<span className="text-sm">Priority</span>
						</div>
						<div className="px-2">
							<PrioritySelector
								project={project}
								variant="soft"
								showLabel={true}
							/>
						</div>

						<div className="flex items-center gap-2 px-2 text-muted-foreground">
							<IconCalendar size={16} />
							<span className="text-sm">Timeline</span>
						</div>
						<div className="flex items-center gap-1">
							<DateSelector
								date={project.startDate ?? undefined}
								setDate={(date) => {
									update.mutate({
										projectPublicId: project.publicId,
										startDate: date,
									});
								}}
								after={project.targetDate ?? undefined}
								placeholder="Start"
								className="h-8 w-fit text-xs"
							/>
							<span className="text-muted-foreground">-</span>
							<DateSelector
								date={project.targetDate ?? undefined}
								setDate={(date) => {
									update.mutate({
										projectPublicId: project.publicId,
										targetDate: date,
									});
								}}
								before={project.startDate ?? undefined}
								placeholder="End"
								className="h-8 w-fit text-xs"
							/>
						</div>

						{/* Labels */}
						<div className="flex items-center gap-2 px-2 text-muted-foreground">
							<IconLabel size={16} />
							<span className="text-sm">Labels</span>
						</div>
						<div className="px-2">
							<LabelSelector
								labels={workspace.labels.project}
								value={project.projectLabelMappings.map((m) => m.label.id)}
								onChange={(ids) => {
									updateLabels.mutate({
										projectPublicId: project.publicId,
										labelIds: ids,
									});
								}}
								variant="inline"
							/>
						</div>
					</div>
				)}
			</div>
		</>
	);
}

interface Project {
	publicId: string;
	name: string;
	colorCode: string;
	icon: string;
	summary?: string | null;
	startDate?: Date | null;
	targetDate?: Date | null;
	projectStatus: {
		publicId: string;
	};
	priority: number;
	projectLabelMappings: {
		label: {
			id: string;
		};
	}[];
}

function Header({ project }: { project: Project }) {
	return (
		<div className="flex w-full flex-row items-center justify-between px-2 py-1">
			<div className="flex flex-row items-center gap-2 text-sm">
				<Button size="sm" variant="ghost">
					Projects
				</Button>
				<Separator orientation="vertical" />
				<Button size="sm" variant="ghost">
					{project.name}
				</Button>
			</div>
		</div>
	);
}
