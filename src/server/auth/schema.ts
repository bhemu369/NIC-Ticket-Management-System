import { boolean, pgSchema, text, timestamp } from "drizzle-orm/pg-core";

const auth = pgSchema("auth");
const date = (name: string) => timestamp(name, { withTimezone: true });
const timestamps = () => ({
	createdAt: date("createdAt").defaultNow().notNull(),
	updatedAt: date("updatedAt").defaultNow().notNull(),
});

export const user = auth.table("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("emailVerified").default(false).notNull(),
	image: text("image"),
	...timestamps(),
});
export const session = auth.table("session", {
	id: text("id").primaryKey(),
	token: text("token").notNull().unique(),
	expiresAt: date("expiresAt").notNull(),
	userId: text("userId").notNull(),
	ipAddress: text("ipAddress"),
	userAgent: text("userAgent"),
	...timestamps(),
});
export const account = auth.table("account", {
	id: text("id").primaryKey(),
	accountId: text("accountId").notNull(),
	providerId: text("providerId").notNull(),
	userId: text("userId").notNull(),
	accessToken: text("accessToken"),
	refreshToken: text("refreshToken"),
	idToken: text("idToken"),
	accessTokenExpiresAt: date("accessTokenExpiresAt"),
	refreshTokenExpiresAt: date("refreshTokenExpiresAt"),
	scope: text("scope"),
	password: text("password"),
	...timestamps(),
});
export const verification = auth.table("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: date("expiresAt").notNull(),
	...timestamps(),
});
