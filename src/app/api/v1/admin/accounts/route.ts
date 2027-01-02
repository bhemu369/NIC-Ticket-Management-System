import { provision } from "@/lib/auth/provision";

export async function POST(request: Request) {
	return provision(request);
}
