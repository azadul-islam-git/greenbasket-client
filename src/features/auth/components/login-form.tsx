"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Leaf,
  LoaderCircle,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import Logo from "@/components/shared/logo";
import { authClient } from "@/lib/auth-client";

import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/login-schema";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function getDashboardLink(role?: string | null) {
  switch (role) {
    case "admin":
      return "/dashboard/admin";

    case "store_manager":
      return "/dashboard/manager";

    case "normal_user":
    default:
      return "/dashboard/customer";
  }
}

function getSafeRedirectPath() {
  const params = new URLSearchParams(window.location.search);

  const intendedPath = params.get("callbackURL") || params.get("redirect");

  // Only allow internal paths to prevent external redirects.
  if (
    intendedPath &&
    intendedPath.startsWith("/") &&
    !intendedPath.startsWith("//")
  ) {
    return intendedPath;
  }

  return null;
}

export default function LoginForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    try {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");

        setError("root", {
          type: "server",
          message: error.message || "Invalid email or password.",
        });

        return;
      }

      toast.success("Welcome back!");

      // Retrieve the newly created session to get the user's role.
      const { data: sessionData, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !sessionData?.user) {
        router.replace("/");
        router.refresh();
        return;
      }

      const intendedPath = getSafeRedirectPath();

      const destination =
        intendedPath || getDashboardLink(sessionData.user.role);

      router.replace(destination);
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      toast.error(message);

      setError("root", {
        type: "server",
        message,
      });
    }
  }

  async function handleGoogleLogin() {
    try {
      setIsGoogleLoading(true);

      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        throw new Error(error.message || "Google login failed.");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to continue with Google.";

      toast.error(message);
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-80px)] overflow-hidden bg-background lg:grid-cols-2">
      {/* Login Form */}
      <div className="flex items-center justify-center px-5 py-12 sm:px-8 lg:px-12 xl:px-20">
        <div className="w-full max-w-md">
          {/* Heading */}
          <div className="mb-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <LockKeyhole className="h-6 w-6" />
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Welcome back!
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Sign in to your GreenBasket account and continue shopping for
              fresh groceries.
            </p>
          </div>

          {/* Google Login */}
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-xl border-border font-medium"
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading || isSubmitting}
          >
            {isGoogleLoading ? (
              <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <svg
                className="mr-2 h-4 w-4"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.34 5.7c4.29-3.96 7.43-9.81 7.43-17.35Z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.54 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19Z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.47 0 11.9-2.13 15.86-5.8l-7.34-5.7c-2.04 1.37-4.65 2.18-8.52 2.18-6.26 0-11.57-4.22-13.46-9.99l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                />
              </svg>
            )}
            Continue with Google
          </Button>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />

            <span className="text-xs font-medium text-muted-foreground">
              OR SIGN IN WITH EMAIL
            </span>

            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="h-11 rounded-xl pl-10"
                  {...register("email")}
                />
              </div>

              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="password">Password</Label>
              </div>

              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="h-11 rounded-xl pl-10 pr-11"
                  {...register("password")}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Form Error */}
            {errors.root && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {errors.root.message}
              </p>
            )}

            {/* Submit */}
            <Button
              type="submit"
              disabled={isSubmitting || isGoogleLoading}
              className="h-11 w-full rounded-xl font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to your account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {/* Register Link */}
          <p className="mt-7 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-primary transition-colors hover:text-primary/80"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* Brand Panel */}
      <div className="relative hidden overflow-hidden bg-primary lg:flex lg:items-center lg:justify-center">
        {/* Background Decorations */}
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />

        <div className="absolute -bottom-40 -left-40 h-125 w-125 rounded-full border border-white/10" />

        <div className="absolute right-20 top-20 h-24 w-24 rounded-full bg-accent/10 blur-2xl" />

        <div className="relative z-10 max-w-lg px-12 py-16 text-primary-foreground xl:px-16">
          {/* Actual GreenBasket Logo */}
          <div className="mb-8">
            <Logo variant="inverse" iconSize={48} />
          </div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90">
            <Leaf className="h-3.5 w-3.5 text-accent" />
            Fresh choices, better living
          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Fresh groceries.
            <br />
            Simple shopping.
            <br />
            <span className="text-accent">Everyday convenience.</span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-7 text-white/70">
            Everything you need for your everyday grocery shopping, all in one
            place. Discover fresh products from trusted local stores with
            GreenBasket.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Discover fresh products from trusted stores",
              "Enjoy a convenient grocery shopping experience",
              "Manage and track your orders easily",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                  <Check className="h-3.5 w-3.5" />
                </div>

                <p className="text-sm text-white/85">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 border-t border-white/15 pt-6">
            <p className="text-xs text-white/50">
              Your everyday grocery marketplace.
            </p>
          </div>
        </div>

        {/* Decorative Produce */}
        <div className="absolute bottom-16 right-12 flex h-16 w-16 rotate-12 items-center justify-center rounded-2xl bg-accent/20 text-3xl">
          🍊
        </div>

        <div className="absolute right-32 top-24 flex h-14 w-14 -rotate-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
          🥑
        </div>

        <div className="absolute bottom-40 left-12 flex h-12 w-12 rotate-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
          🥕
        </div>
      </div>
    </div>
  );
}
