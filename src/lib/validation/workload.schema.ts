import { z } from "zod";

export const elasticOptionSchema = z.enum([
  "iaas_small",
  "iaas_medium",
  "iaas_large",
  "paas",
]);

export const workloadInputSchema = z.object({
  name: z
    .string()
    .trim()
    .max(120, "Scenario name must be 120 characters or fewer")
    .optional(),
  users: z
    .number({ invalid_type_error: "Users must be a number" })
    .int("Users must be a whole integer")
    .min(1, "Users must be at least 1")
    .max(1_000_000, "Users must be 1,000,000 or fewer"),
  hourlyTraffic: z
    .array(
      z
        .number({ invalid_type_error: "Each hourly traffic value must be a number" })
        .finite("Traffic values must be finite numbers")
        .min(0, "Hourly traffic cannot be negative")
        .max(1_000_000, "Hourly traffic exceeds supported range")
    )
    .length(24, "Hourly traffic curve must contain exactly 24 hourly values (hours 0 to 23)"),
  storageGb: z
    .number({ invalid_type_error: "Storage must be a number" })
    .finite("Storage must be a finite number")
    .min(0, "Storage cannot be negative")
    .max(10_000_000, "Storage exceeds supported range"),
  dataOutGb: z
    .number({ invalid_type_error: "Data transfer out must be a number" })
    .finite("Data transfer out must be a finite number")
    .min(0, "Data transfer out cannot be negative")
    .max(10_000_000, "Data transfer out exceeds supported range"),
  needsOsControl: z.boolean({
    invalid_type_error: "OS-level control must be a boolean",
  }),
  dataOnCampus: z.boolean({
    invalid_type_error: "Data on campus must be a boolean",
  }),
  sharedCommunity: z.boolean().optional().default(false),
  elasticModel: elasticOptionSchema.optional().default("paas"),
});

export const scenarioCreateSchema = workloadInputSchema.extend({
  name: z
    .string({ required_error: "Scenario name is required" })
    .trim()
    .min(1, "Scenario name cannot be empty")
    .max(120, "Scenario name must be 120 characters or fewer"),
});

export const scenarioIdSchema = z.string().uuid("Scenario ID must be a valid UUID");

export type ValidatedWorkloadInput = z.infer<typeof workloadInputSchema>;
export type ValidatedScenarioCreateInput = z.infer<typeof scenarioCreateSchema>;
