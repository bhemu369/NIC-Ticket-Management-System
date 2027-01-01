import { developmentTarget } from "../../config/neon-target.ts";

import {
	DeleteObjectCommand,
	GetObjectCommand,
	PutObjectCommand,
	S3Client,
} from "@aws-sdk/client-s3";

export const evidenceBucket = "ticket-evidence";

let objectStorage: S3Client | undefined;

export function getObjectStorage() {
	if (typeof window !== "undefined") throw new Error("Object storage access is server-side only.");
	if (objectStorage) {
		return objectStorage;
	}

	const requiredVariables = [
		"AWS_ACCESS_KEY_ID",
		"AWS_SECRET_ACCESS_KEY",
		"AWS_ENDPOINT_URL_S3",
		"AWS_REGION",
	] as const;
	const missingVariables = requiredVariables.filter((name) => !process.env[name]);

	if (missingVariables.length > 0) {
		throw new Error(
			`Neon Object Storage is missing environment variables: ${missingVariables.join(", ")}`,
		);
	}

	const endpoint = new URL(process.env.AWS_ENDPOINT_URL_S3!);
	const branchId = process.env.NEON_BRANCH_ID;
	if (endpoint.protocol !== "https:" || !branchId ||
		!endpoint.hostname.startsWith(branchId + ".storage.") ||
		!endpoint.hostname.endsWith(".neon.tech") ||
		!["development", "production"].includes(process.env.NEON_BRANCH ?? "") ||
		(process.env.NEON_BRANCH === "development" && branchId !== developmentTarget.branchId) ||
		(process.env.NODE_ENV === "development" && process.env.NEON_BRANCH !== "development")) {
		throw new Error("Expected branch-scoped HTTPS Neon storage configuration.");
	}
	// Pass the reviewed endpoint and credentials explicitly. This prevents the
	// runtime from silently falling back to an unrelated AWS profile or role.
	objectStorage = new S3Client({
		credentials: {
			accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
			secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
		},
		endpoint: process.env.AWS_ENDPOINT_URL_S3,
		forcePathStyle: true,
		region: process.env.AWS_REGION,
	});
	return objectStorage;
}

/** Use server-generated object keys; never pass a client-provided filename as the key. */
export function uploadTicketEvidence(
	objectKey: string,
	body: Uint8Array,
	contentType: string,
) {
	return getObjectStorage().send(
		new PutObjectCommand({
			Bucket: evidenceBucket,
			Key: objectKey,
			Body: body,
			ContentType: contentType,
		}),
	);
}

export async function downloadTicketEvidence(objectKey: string) {
	const result = await getObjectStorage().send(
		new GetObjectCommand({ Bucket: evidenceBucket, Key: objectKey }),
	);
	if (!result.Body) {
		throw new Error("Neon Object Storage returned an empty object body.");
	}

	return {
		body: new Uint8Array(await result.Body.transformToByteArray()),
		contentType: result.ContentType ?? "application/octet-stream",
	};
}

export function deleteTicketEvidence(objectKey: string) {
	return getObjectStorage().send(
		new DeleteObjectCommand({ Bucket: evidenceBucket, Key: objectKey }),
	);
}

/** Close during orderly standalone worker shutdown. */
export function closeObjectStorage() {
	objectStorage?.destroy();
	objectStorage = undefined;
}
