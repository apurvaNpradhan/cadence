import { GenericSelector } from "@/components/selectors/generic-selector";
import { useWorkspaceConfig } from "@/features/workspaces/components/hooks/use-workspace";
import { useUpdateProject } from "../hooks/use-project";

interface StatusSelectorProps {
	project: {
		publicId: string;
		projectStatus: {
			publicId: string;
		};
	};
	onChange?: (statusPublicId: string) => void;
	showLabel?: boolean;
	className?: string;
	variant?: "default" | "soft";
	size?: "default" | "sm" | "lg" | "icon" | "icon-xs";
}

export function StatusSelector({
	project,
	onChange,
	showLabel = false,
	className,
	variant = "default",
	size = "sm",
}: StatusSelectorProps) {
	const { data: workspace } = useWorkspaceConfig();
	const update = useUpdateProject();

	const statuses = (workspace?.projectStatuses || []).map((s) => ({
		...s,
		color: s.colorCode,
	}));

	const handleStatusChange = (statusPublicId: string) => {
		if (onChange) {
			onChange(statusPublicId);
		} else {
			update.mutate({
				projectPublicId: project.publicId,
				projectStatusPublicId: statusPublicId,
			});
		}
	};

	return (
		<GenericSelector
			items={statuses}
			value={project.projectStatus.publicId}
			onValueChange={handleStatusChange}
			getId={(item) => item.publicId}
			getLabel={(item) => item.name}
			renderIcon={(item, iconSize) => (
				<div
					className="shrink-0 rounded-full"
					style={{
						backgroundColor: item.colorCode,
						width: (iconSize ?? 16) / 2,
						height: (iconSize ?? 16) / 2,
					}}
				/>
			)}
			showLabel={showLabel}
			placeholder="Status"
			className={className}
			variant={variant}
			size={size}
		/>
	);
}
