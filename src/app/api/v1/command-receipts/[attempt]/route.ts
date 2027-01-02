import { provision } from "@/lib/auth/provision";

export async function GET(request: Request, context: RouteContext<"/api/v1/command-receipts/[attempt]">) {
	return provision(request, (await context.params).attempt);
}
