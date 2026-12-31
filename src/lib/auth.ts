import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { createAuthMiddleware, APIError } from "better-auth/api";

import { client, db } from "@/lib/db";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  appName: "GreenBasket",

  baseURL: process.env.BETTER_AUTH_URL,

  database: mongodbAdapter(db, { client }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),

  user: {
    additionalFields: {
      role: {
        type: ["normal_user", "store_manager", "admin"],
        required: false,
        defaultValue: "normal_user",
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // Prevent public registration with unauthorized roles.
      if (ctx.path === "/sign-up/email") {
        const requestedRole = ctx.body?.role;

        if (
          requestedRole !== undefined &&
          !["normal_user", "store_manager"].includes(requestedRole)
        ) {
          throw new APIError("FORBIDDEN", {
            message: "You cannot register with this role.",
          });
        }
      }

      // Prevent users from changing their own role.
      if (ctx.path === "/update-user" && "role" in (ctx.body ?? {})) {
        throw new APIError("FORBIDDEN", {
          message: "You are not allowed to change your account role.",
        });
      }
    }),
  },

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          email: user.email,
          role: user.role,
        }),
      },
    }),
  ],
});
