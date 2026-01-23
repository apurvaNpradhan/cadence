import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useOnboardingStore } from "@/features/onboarding/onboarding.store";
import {
	authClient,
	sessionQueryOptions,
	workspacesQueryOptions,
} from "@/lib/auth-client";

export const Route = createFileRoute("/(authenicated)/onboarding/complete")({
	component: RouteComponent,
});

function RouteComponent() {
	const { queryClient } = Route.useRouteContext();
	const navigate = useNavigate();
	const orgName = useOnboardingStore((state) => state.name);
	const orgSlug = useOnboardingStore((state) => state.slug);
	const form = useForm({});
	const isCompleted = useRef(false);

	const onSubmit = async () => {
		if (!orgName || !orgSlug) {
			navigate({ to: "/onboarding/workspace" });
			return;
		}
		const { data, error } = await authClient.organization.create({
			name: orgName,
			slug: orgSlug,
		});

		if (error) {
			toast.error(error.message);
			return;
		}

		const responses = await Promise.all([
			authClient.updateUser({
				onboardingCompleted: new Date(),
			}),
			authClient.organization.setActive({
				organizationId: data.id,
			}),
		]);

		if (responses[0].error) {
			toast.error(responses[0].error.message);
			return;
		}

		if (responses[1].error) {
			toast.error(responses[1].error.message);
			return;
		}

		queryClient.setQueryData(sessionQueryOptions.queryKey, (oldData: any) => {
			if (!oldData) return oldData;
			return {
				...oldData,
				user: {
					...oldData.user,
					onboardingCompleted: new Date(),
				},
				session: {
					...oldData.session,
					activeOrganizationId: data.id,
				},
			};
		});

		// Invalidate and refetch to ensure we have the latest data from server
		await Promise.all([
			queryClient.invalidateQueries({
				queryKey: sessionQueryOptions.queryKey,
			}),
			queryClient.invalidateQueries({
				queryKey: workspacesQueryOptions.queryKey,
			}),
		]);

		const newSession = await queryClient.fetchQuery(sessionQueryOptions);

		if (!newSession?.data?.user.onboardingCompleted) {
			toast.error("Failed to verify onboarding completion. Please try again.");
			return;
		}

		toast.success("Onboarding completed successfully");

		isCompleted.current = true;

		useOnboardingStore.setState({
			name: "",
			slug: "",
		});

		await navigate({
			to: "/$slug/home",
			params: {
				slug: orgSlug,
			},
		});
	};

	useEffect(() => {
		if (!useOnboardingStore.persist.hasHydrated()) return;
		if (isCompleted.current) return;

		if (!orgName || !orgSlug) {
			navigate({ to: "/onboarding/workspace" });
		}
	}, [navigate, orgName, orgSlug]);
	return (
		<div className="flex h-svh w-full items-center justify-center">
			<Card className="w-full max-w-md">
				<CardContent>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="flex flex-col gap-4"
					>
						<Button
							type="submit"
							className="mt-4 w-full"
							disabled={form.formState.isSubmitting}
						>
							Finish onboarding
						</Button>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
