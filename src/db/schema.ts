import {
  pgTable,
  varchar,
  text,
  timestamp,
  time,
  boolean,
  integer,
  uuid,
  index,
  check,
  numeric,
  unique,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

export const businessStatus = pgEnum("business_status", [
  "active",
  "inactive",
  "suspended",
]);

export const userStatus = pgEnum("user_status", [
  "active",
  "inactive",
  "suspended",
]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email").notNull().unique(),
  username: varchar("user_name", { length: 20 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  status: userStatus("status").default("inactive").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .unique()
    .notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  phone: varchar("phone_number", { length: 16 }),
});

export const businesses = pgTable(
  "businesses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    businessName: varchar("business_name").notNull(),
    category: varchar("category").notNull(),
    status: businessStatus("status").notNull().default("active"),
    verify: boolean("verify").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("business_user_id_idx").on(table.userId)],
);

export const addresses = pgTable("addresses", {
  id: uuid("id").primaryKey().defaultRandom(),
  businessId: uuid("business_id")
    .references(() => businesses.id, { onDelete: "cascade" })
    .unique(),
  streetName: varchar("street_name").notNull(),
  city: varchar("city").notNull(),
  state: varchar("state").notNull(),
  country: varchar("country").notNull(),
});

export const services = pgTable(
  "services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    businessId: uuid("business_id")
      .references(() => businesses.id, { onDelete: "cascade" })
      .notNull(),
    serviceName: varchar("service_name").notNull(),
    price: numeric("service_price", { precision: 10, scale: 2 }),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("service_business_id_idx").on(table.businessId)],
);

export const availabilitySettings = pgTable(
  "availability_settings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    businessId: uuid("business_id")
      .references(() => businesses.id, { onDelete: "cascade" })
      .notNull(),
    day: varchar("day").notNull(),
    openTime: time("open_time").notNull(),
    closedTime: time("closed_time").notNull(),
    isOpen: boolean("is_open").notNull().default(false),
    slotDurationMinutes: integer("slot_duration_in_minutes").notNull(),
  },
  (table) => [
    index("availability_business_idx").on(table.businessId),
    unique("business_day_unique").on(table.businessId, table.day),
  ],
);

export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    businessId: uuid("business_id").references(() => businesses.id, {
      onDelete: "cascade",
    }),
    clientName: varchar("client_name").notNull(),
    bookedService: varchar("booked_service").notNull(),
    bookedPrice: numeric("booked_price", { precision: 10, scale: 2 }),
    clientPhone: varchar("client_phone", { length: 16 }).notNull(),
    clientEmail: varchar("client_email").notNull(),
    note: text("note"),
    dateTime: timestamp("date_time").notNull(),
    ref: varchar("ref").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("booking_business_idx").on(table.businessId)],
);

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles),
  business: many(businesses),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const businessRelations = relations(businesses, ({ one, many }) => ({
  user: one(users, {
    fields: [businesses.userId],
    references: [users.id],
  }),
  availability: many(availabilitySettings),
  address: one(addresses),
  services: many(services),
  bookings: many(bookings),
}));

export const addressRelations = relations(addresses, ({ one }) => ({
  business: one(businesses, {
    fields: [addresses.businessId],
    references: [businesses.id],
  }),
}));

export const serviceRelations = relations(services, ({ one }) => ({
  business: one(businesses, {
    fields: [services.businessId],
    references: [businesses.id],
  }),
}));

export const availabilityRelations = relations(
  availabilitySettings,
  ({ one }) => ({
    business: one(businesses, {
      fields: [availabilitySettings.businessId],
      references: [businesses.id],
    }),
  }),
);

export const bookingRelations = relations(bookings, ({ one }) => ({
  business: one(businesses, {
    fields: [bookings.businessId],
    references: [businesses.id],
  }),
}));

export type Users = typeof users.$inferSelect;
export type Profiles = typeof profiles.$inferSelect;
export type Businesses = typeof businesses.$inferSelect;
export type Addresses = typeof addresses.$inferSelect;
export type Services = typeof services.$inferSelect;
export type Availability = typeof availabilitySettings.$inferSelect;
export type Bookings = typeof bookings.$inferSelect;

export const userInsertSchema = createInsertSchema(users);
export const profileInsertSchema = createInsertSchema(profiles);
export const businessInsertSchema = createInsertSchema(businesses);
export const addressInsertSchema = createInsertSchema(addresses);
export const serviceInsertSchema = createInsertSchema(services);
export const availabilityInsertSchema =
  createInsertSchema(availabilitySettings);
export const bookingsInsertSchema = createInsertSchema(bookings);
