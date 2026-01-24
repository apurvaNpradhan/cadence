import React from "react";
import { AppSidebar } from "@/components/layout/sidebar/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { HeaderOutlet } from "./header-context";

interface MainLayoutProps {
	children: React.ReactNode;
	header?: React.ReactNode;
	headersNumber?: 1 | 2;
}

const isEmptyHeader = (header: React.ReactNode | undefined): boolean => {
	if (!header) return true;

	if (React.isValidElement(header) && header.type === React.Fragment) {
		const props = header.props as { children?: React.ReactNode };

		if (!props.children) return true;

		if (Array.isArray(props.children) && props.children.length === 0) {
			return true;
		}
	}

	return false;
};

export default function MainLayout({
	children,
	header,
	headersNumber = 2,
}: MainLayoutProps) {
	const height = {
		1: "h-[calc(100svh-40px)] lg:h-[calc(100svh-56px)]",
		2: "h-[calc(100svh-80px)] lg:h-[calc(100svh-96px)]",
	};

	const effectiveHeader = header || <HeaderOutlet />;

	return (
		<SidebarProvider>
			<AppSidebar />
			<div className="h-svh w-full overflow-hidden lg:p-2">
				<div className="flex h-full w-full flex-col items-center justify-start overflow-hidden lg:rounded-md lg:border">
					{effectiveHeader}
					<div
						className={cn(
							"relative w-full overflow-auto md:max-w-6xl",
							isEmptyHeader(effectiveHeader)
								? "h-full"
								: height[headersNumber as keyof typeof height],
						)}
					>
						{children}
					</div>
				</div>
			</div>
		</SidebarProvider>
	);
}
