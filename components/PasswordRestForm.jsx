"use client";

import { updatePassword } from "@/utils/supabaseActions";
import { useEffect, useState, useTransition } from "react";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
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
import CustomIcons from "./CustomIcons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

const initialState = {
  error: "",
  success: "",
};

export default function PasswordResetForm() {
  const [state, formAction] = useFormState(updatePassword, initialState);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const { error, success } = state;
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const formSchema = z
    .object({
      password: z.string().min(6, "Password must be at least 6 characters."),
      confirmPassword: z
        .string()
        .min(6, "Password must be at least 6 characters."),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (error) {
      toast.error(error);
    }

    if (success) {
      toast.success("Password reset successfully. You can now log in.");
      router.replace("/login");
    }
  }, [error, success]);

  const handleSubmit = (formData) => {
    startTransition(() => {
      formAction(formData);
    });
  };

  return (
    <div className="h-screen flex mx-auto items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <p className="text-4xl font-semibold mb-6">Reset Your Password</p>
        <Form {...form}>
          <form action={handleSubmit} className="space-y-8">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="password">
                    New Password <span className="text-red-600">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showNewPassword ? "text" : "password"}
                        placeholder="Enter your new password"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-3 flex items-center text-sm text-black hover:underline"
                      >
                        {showNewPassword ? (
                          <CustomIcons name="eyeClose" size={24} />
                        ) : (
                          <CustomIcons name="eyeOpen" size={24} />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="confirmPassword">
                    Confirm Password <span className="text-red-600">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your new password"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-3 flex items-center text-sm text-black hover:underline"
                      >
                        {showConfirmPassword ? (
                          <CustomIcons name="eyeClose" size={24} />
                        ) : (
                          <CustomIcons name="eyeOpen" size={24} />
                        )}
                      </button>
                    </div>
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
                "Save Password"
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
