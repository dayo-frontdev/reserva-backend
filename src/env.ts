import { env as loadEnv } from "custom-env";
import z, { ZodError } from "zod";

process.env.APP_STAGE = process.env.APP_STAGE || "dev";

const isDev = process.env.APP_STAGE === "dev";
const isTest = process.env.APP_STAGE === "test";
const isProd = process.env.APP_STAGE === "production";

if (isDev) {
  loadEnv();
} else if (isTest) {
  loadEnv("test");
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]),
  APP_STAGE: z.enum(["dev", "production", "test"]).default("dev"),
  JWT_ACCESS_SECRET: z.string().max(32),
  JWT_REFRESH_SECRET: z.string().max(32),
  JWT_EXPIRE_IN: z.string().default("7d"),
  DATABASE_URL: z.string().startsWith("postgresql://"),
  BCRYPT_ROUND: z.coerce.number().default(12),
  PORT: z.number().default(3000),
});

export type Env = z.infer<typeof envSchema>;

let env: Env;

try {
  env = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof ZodError) {
    console.error("❌ Invalid environment variables:");
    console.error(JSON.stringify(error.flatten().fieldErrors, null, 2));

    error.issues.forEach((err) => {
      const path = err.path.join(".");
      console.error(`  ${path}: ${err.message}`);
    });

    process.exit(1);
  }

  throw error;
}

export const isTesting = () => env.APP_STAGE === "test";
export const isProduction = () => env.APP_STAGE === "production";
export const isDevelopment = () => env.APP_STAGE === "dev";

export { env };
export default env;
