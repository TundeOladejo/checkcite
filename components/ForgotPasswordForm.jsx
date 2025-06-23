"use client";

import { useFormState } from "react-dom";
import { resetPasswordAction } from "@/app/actions/resetPassword";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useEffect, useState } from "react";

const initialState = { error: "", success: "" };

export default function ForgotPasswordForm() {
  const [state, formAction] = useFormState(resetPasswordAction, initialState);
  const { error, success } = state;

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (error) {
      setIsLoading(false); // Stop loading if an error occurs
      toast.error(error);
    }

    if (success) {
      setIsLoading(false); // Stop loading on success
      toast.success(success, {
        description:
          "If the email exists, a password reset link has been sent. Check your inbox (and spam folder) for the link",
        duration: 10000,
      });
    }
  }, [error, success]);

  const handleSubmit = () => {
    setIsLoading(true);
  };

  return (
    <div className="h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl md:text-4xl font-semibold">
            Forgot Password
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Enter your email to receive a password reset link.
          </p>
        </div>

        <form
          action={async (formData) => {
            handleSubmit();
            await formAction(formData);
          }}
          className="space-y-6"
        >
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium">
              Email Address
            </label>
            <Input
              type="email"
              name="email"
              id="email"
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </div>

          <Button
            className="w-full mt-4 bg-[#D22779] flex justify-center items-center"
            size="xl"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="relative flex h-4 w-4 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
              </span>
            ) : (
              "Reset Password"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
