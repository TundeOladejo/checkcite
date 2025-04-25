"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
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
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

const ForgotPasswordForm = () => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const formSchema = z.object({
    email: z
      .string()
      .email("Invalid email address. Please check and try again")
      .nonempty("Email is required"),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  const handleResetPassword = async (data) => {
    setLoading(true);
    try {
      const supabase = createClient();
      
      // Add client-side email validation
      if (!data.email.includes('@')) {
        throw new Error('Please enter a valid email address');
      }

      // Show immediate feedback
      toast.info('Sending reset link...', {
        duration: 5000,
        description: 'Please wait while we process your request'
      });

      const { error, data: response } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/password-reset`,
        // Add these options for better email delivery
        emailRedirectTo: `${window.location.origin}/password-reset`,
        captchaToken: null, // Add if using captcha
      });

      if (error) throw error;

      // Immediate success feedback
      toast.success('Password reset email sent!', {
        description: 'Check your inbox (and spam folder) for the reset link',
        duration: 10000,
        action: {
          label: 'Go to Login',
          onClick: () => router.push("/login"),
        },
      });

      // Track email sending time
      const sendTime = new Date();
      console.log(`Reset email sent at: ${sendTime.toISOString()}`);

    } catch (err) {
      console.error("Error sending reset email:", err);
      
      // More specific error messages
      let errorMessage = 'Failed to send reset email. Please try again.';
      if (err.message.includes('rate limit')) {
        errorMessage = 'Too many requests. Please wait before trying again.';
      } else if (err.message.includes('email')) {
        errorMessage = 'Invalid email address. Please check and try again.';
      }
      
      toast.error(errorMessage, {
        action: {
          label: 'Try Again',
          onClick: () => form.reset(),
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex mx-auto items-center justify-center">
      <div className="w-full max-w-sm">
        <div className="mb-6">
          <p className="text-2xl md:text-4xl font-semibold">Forgot Password</p>
          <p>Enter your email to receive a password reset link.</p>
        </div>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleResetPassword)}
            className="space-y-8"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="email">
                    Email Address <span className="text-red-600">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      id="email"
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
              disabled={loading}
            >
              {loading ? (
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
};

export default ForgotPasswordForm;