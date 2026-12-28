"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Leaf,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Store,
  UserRound,
  X,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/features/auth/schemas/register-schema";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/components/shared/logo";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export default function RegisterForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "normal_user",
    },
  });

  const password = useWatch({ control, name: "password" }) ?? "";

  const passwordRules = [
    {
      label: "At least 6 characters",
      valid: password.length >= 6,
    },
    {
      label: "At least one uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "At least one lowercase letter",
      valid: /[a-z]/.test(password),
    },
  ];

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image size must be less than 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
  };

  const removeSelectedImage = () => {
    setSelectedImage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadProfileImage = async (file: File): Promise<string> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      throw new Error("API URL is not configured.");
    }

    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`${apiUrl}/api/upload-image`, {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok || !result.success || !result.imageUrl) {
      throw new Error(result.message || "Failed to upload profile image.");
    }

    return result.imageUrl;
  };

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      let imageUrl: string | undefined;

      if (selectedImage) {
        setIsUploading(true);
        imageUrl = await uploadProfileImage(selectedImage);
        setIsUploading(false);
      }

      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
        ...(imageUrl && { image: imageUrl }),
      });

      if (error) {
        throw new Error(error.message || "Registration failed.");
      }

      toast.success("Account created successfully!");

      // Sign out so the user can log in from the login page.
      await authClient.signOut();

      router.push("/login");
      router.refresh();
    } catch (error) {
      setIsUploading(false);

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setError("root", {
        type: "manual",
        message,
      });

      toast.error(message);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setIsGoogleLoading(true);

      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        throw new Error(error.message || "Google registration failed.");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to continue with Google.";

      toast.error(message);
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-80px)] overflow-hidden bg-background lg:grid-cols-2">
      {/* Registration form */}
      <div className="flex items-center justify-center px-5 py-12 sm:px-8 lg:px-12 xl:px-20">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl text-primary">
              <Logo />
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Create your account
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Join GreenBasket and enjoy a simpler grocery shopping experience.
            </p>
          </div>

          {/* Google registration */}
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-xl border-border font-medium"
            onClick={handleGoogleSignUp}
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

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium text-muted-foreground">
              OR REGISTER WITH EMAIL
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>

              <div className="relative">
                <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="name"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  className="h-11 rounded-xl pl-10"
                  {...register("name")}
                />
              </div>

              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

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

            {/* Profile image */}
            <div className="space-y-2">
              <Label htmlFor="profile-image">
                Profile picture{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>

              <input
                ref={fileInputRef}
                id="profile-image"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />

              {selectedImage ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <ImagePlus className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {selectedImage.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(selectedImage.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                    onClick={removeSelectedImage}
                    aria-label="Remove selected image"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-20 w-full items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 text-sm transition-colors hover:border-primary hover:bg-primary/5"
                >
                  <ImagePlus className="h-5 w-5 text-primary" />
                  <span className="text-muted-foreground">
                    Choose a profile picture
                  </span>
                </button>
              )}

              <p className="text-xs text-muted-foreground">
                JPG, PNG or other image formats. Maximum size: 10 MB.
              </p>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>

              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  autoComplete="new-password"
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

              <div className="space-y-1.5 pt-1">
                {passwordRules.map((rule) => (
                  <div
                    key={rule.label}
                    className="flex items-center gap-2 text-xs"
                  >
                    <Check
                      className={`h-3.5 w-3.5 ${
                        rule.valid ? "text-primary" : "text-muted-foreground/40"
                      }`}
                    />
                    <span
                      className={
                        rule.valid ? "text-primary" : "text-muted-foreground"
                      }
                    >
                      {rule.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Account role */}
            <div className="space-y-2">
              <Label>Choose account type</Label>

              <div className="grid grid-cols-2 gap-3">
                <label className="relative cursor-pointer">
                  <input
                    type="radio"
                    value="normal_user"
                    className="peer sr-only"
                    {...register("role")}
                  />

                  <div className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-border p-3 text-center transition-all peer-checked:border-primary peer-checked:bg-primary/5 peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2">
                    <UserRound className="h-5 w-5 text-primary" />
                    <span className="text-sm font-semibold">Customer</span>
                    <span className="text-xs text-muted-foreground">
                      Shop groceries
                    </span>
                  </div>

                  <span className="absolute right-2 top-2 hidden text-primary peer-checked:block">
                    <Check className="h-4 w-4" />
                  </span>
                </label>

                <label className="relative cursor-pointer">
                  <input
                    type="radio"
                    value="store_manager"
                    className="peer sr-only"
                    {...register("role")}
                  />

                  <div className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-border p-3 text-center transition-all peer-checked:border-primary peer-checked:bg-primary/5 peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2">
                    <Store className="h-5 w-5 text-primary" />
                    <span className="text-sm font-semibold">Store Manager</span>
                    <span className="text-xs text-muted-foreground">
                      Manage a store
                    </span>
                  </div>

                  <span className="absolute right-2 top-2 hidden text-primary peer-checked:block">
                    <Check className="h-4 w-4" />
                  </span>
                </label>
              </div>

              {errors.role && (
                <p className="text-xs text-destructive">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Form error */}
            {errors.root && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {errors.root.message}
              </p>
            )}

            {/* Submit */}
            <Button
              type="submit"
              disabled={isSubmitting || isUploading || isGoogleLoading}
              className="h-11 w-full rounded-xl font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"
            >
              {isUploading ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  Uploading profile picture...
                </>
              ) : isSubmitting ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary transition-colors hover:text-primary/80"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-primary lg:flex lg:items-center lg:justify-center">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-40 h-125 w-125 rounded-full border border-white/10" />
        <div className="absolute right-20 top-20 h-24 w-24 rounded-full bg-accent/10 blur-2xl" />

        <div className="relative z-10 max-w-lg px-12 py-16 text-primary-foreground xl:px-16">
          <div className="mb-8">
            <Logo variant="inverse" iconSize={48} />
          </div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90">
            <Leaf className="h-3.5 w-3.5 text-accent" />
            Your everyday grocery marketplace.
          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Good food.
            <br />
            Good choices.
            <br />
            <span className="text-accent">Delivered fresh.</span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-7 text-white/70">
            Discover fresh groceries, explore trusted local stores, and make
            everyday shopping easier with GreenBasket.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Shop fresh groceries from trusted stores",
              "Enjoy a simple and convenient shopping experience",
              "Keep track of your orders in one place",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                  <Check className="h-3.5 w-3.5" />
                </div>

                <p className="text-sm text-white/85">{item}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative produce icons */}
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
