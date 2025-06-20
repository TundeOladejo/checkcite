"use client";

import { createClient } from "@/lib/supabase/client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

const formSchema = z.object({
  email: z
    .string()
    .nonempty("Email is required")
    .email("Invalid email address. Please check and try again"),
});

export default function ForgotPasswordForm() {
  const router = useRouter();
  const supabase = createClient();
  const [isPending, startTransition] = useTransition();
  const [cooldown, setCooldown] = useState(0);
  const [timer, setTimer] = useState(null);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  // Cooldown countdown effect
  useEffect(() => {
    if (cooldown > 0) {
      const t = setTimeout(() => {
        setCooldown(cooldown - 1);
      }, 1000);
      setTimer(t);
    } else {
      clearTimeout(timer);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (formData) => {
    setCooldown(60); // start 60s cooldown

    startTransition(async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(
        formData.email,
        {
          redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/password-reset`,
        }
      );

      if (error) {
        if (error.message.includes("user")) {
          toast.error("No account found with that email.");
        } else if (
          error.message.includes("rate limit") ||
          error.message.toLowerCase().includes("too many requests")
        ) {
          toast.error("You’ve requested too many times. Please wait.");
        } else {
          toast.error("Something went wrong: " + error.message);
        }

        setCooldown(0); // stop cooldown if it failed
      } else {
        toast.success("Password reset email sent!", {
          description: "Check your inbox and spam folder.",
          duration: 10000,
          action: {
            label: "Go to Login",
            onClick: () => router.push("/login"),
          },
        });
        form.reset();
      }
    });
  };

  return (
    <div className="h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl md:text-4xl font-semibold">Forgot Password</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Enter your email to receive a password reset link.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      {...field}
                      autoComplete="email"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              className="w-full mt-4 bg-[#D22779] flex justify-center items-center"
              size="xl"
              type="submit"
              disabled={isPending || cooldown > 0}
            >
              {isPending ? (
                <span className="relative flex h-4 w-4 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
                </span>
              ) : cooldown > 0 ? (
                `Wait ${cooldown}s`
              ) : (
                "Reset Password"
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
