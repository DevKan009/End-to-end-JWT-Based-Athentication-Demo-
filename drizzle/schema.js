import { pgTable, varchar, uuid, text, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum('user_role', ['admin', 'user', 'guest']);

export const usersTable = pgTable('users', {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 250 }).notNull(),
    email: varchar({ length: 250 }).notNull().unique(),
    password: text().notNull(),
    hash: text().notNull(),
    role: roleEnum().default('user').notNull(),
})

export const sessionTable = pgTable('session', {
    sessionId: uuid().primaryKey().defaultRandom(),
    userId: uuid()
        .references(() => usersTable.id)
        .notNull(),
    createdAt: timestamp().defaultNow().notNull(),
});