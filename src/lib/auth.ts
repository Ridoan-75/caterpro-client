import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient, ObjectId } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var __caterproAuthMongo: MongoClient | undefined;
}

const mongo = globalThis.__caterproAuthMongo ?? new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017", { ignoreUndefined: true });
globalThis.__caterproAuthMongo = mongo;
const db = mongo.db(process.env.DB_NAME ?? "caterpro");

const baseURL = (process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");

const strongPassword = (value: unknown) =>
  typeof value === "string" && value.length >= 8 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value);

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          prompt: "select_account" as const,
        },
      }
    : undefined;

export const auth = betterAuth({
  appName: "CaterPro",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),
  trustedOrigins: [baseURL],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 64,
    autoSignIn: true,
  },
  socialProviders: google,
  user: {
    additionalFields: {
      // `input: false` means the client can never set these on sign-up or profile update.
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const body = ctx.body as Record<string, unknown> | undefined;
        if (!strongPassword(body?.password)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must be at least 8 characters and include an uppercase letter, a lowercase letter and a number.",
          });
        }
        if (typeof body?.name !== "string" || body.name.trim().length < 2) {
          throw new APIError("BAD_REQUEST", { message: "Please enter your full name." });
        }
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        // Deactivated accounts cannot start new sessions (email or Google).
        before: async (session) => {
          const user = await db.collection("user").findOne({ _id: new ObjectId(String(session.userId)) }, { projection: { isActive: 1 } });
          if (user?.isActive === false) {
            throw new APIError("FORBIDDEN", { message: "This account has been deactivated. Please contact CaterPro support." });
          }
          return { data: session };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user.role as string | undefined) ?? "customer",
        }),
      },
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
