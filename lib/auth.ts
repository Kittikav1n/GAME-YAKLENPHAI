import "dotenv/config";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { username } from "better-auth/plugins";
import { prisma } from "./prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      const result = ctx.context.returned as { user?: { id?: string } } | undefined;
      const userId = result?.user?.id;
      if (!userId) return;

      // Better Auth can return a synthetic user for an existing email.
      const account = await prisma.account.findFirst({
        where: { userId, providerId: "credential" },
        select: { id: true },
      });

      if (!account) {
        throw new APIError("UNPROCESSABLE_ENTITY", {
          code: "SIGN_UP_NOT_COMPLETED",
          message: "สร้างบัญชีไม่สำเร็จ อีเมลซ้ำ",
        });
      }
    }),
  },
  plugins: [username()],
});