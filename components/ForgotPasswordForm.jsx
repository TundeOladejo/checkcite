"use client";

import { sendResetPasswordEmail } from "@/utils/supabaseActions";
import { useFormState } from "react-dom";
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
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";

const initialState = {
  error: "",
  success: "",
};

const formSchema = z.object({
  email: z
    .string()
    .nonempty("Email is required")
    .email("Invalid email address. Please check and try again"),
});

export default function ForgotPasswordForm() {
  const [state, formAction] = useFormState(sendResetPasswordEmail, initialState);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  const { error, success } = state;

  useEffect(() => {
    if (error) {
      toast.error(error, {
        action: {
          label: "Try Again",
          onClick: () => form.reset(),
        },
      });
    }

    if (success) {
      toast.success("Password reset email sent!", {
        description: "Check your inbox (and spam folder) for the reset link",
        duration: 10000,
        action: {
          label: "Go to Login",
          onClick: () => router.push("/login"),
        },
      });
      form.reset();
    }
  }, [error, success]);

  const handleSubmit = (formData) => {
    startTransition(() => {
      formAction(formData);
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
          <form action={handleSubmit} className="space-y-6">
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
              disabled={isPending}
            >
              {isPending ? (
                <span className="relative flex h-4 w-4 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
                </span>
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
