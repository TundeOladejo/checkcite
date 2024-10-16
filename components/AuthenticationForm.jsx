"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Form, FormMessage } from "@/components/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FiArrowLeft } from "react-icons/fi";
import axios from "axios";

const AuthenticationForm = () => {
  const [value, setValue] = useState("");
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const formSchema = z.object({
    otp: z
      .string()
      .length(6, { message: "OTP must be exactly 6 digits." })
      .regex(/^\d+$/, { message: "OTP must contain only numbers." }),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      otp: "",
    },
  });

  const handleSubmit = async (data) => {
    if (otpAttempts >= 3) {
      setIsDialogOpen(true);
      return;
    }

    setLoading(true);

    try {
      const email = localStorage.getItem("userEmail");
      const response = await axios.post("/api/verify-otp", {
        email,
        otp: data.otp,
      });

      if (response.data.message === "OTP verified successfully!") {
        // Store the JWT token in localStorage or sessionStorage
        localStorage.setItem("token", response.data.token);
        console.log("Token set:", localStorage.getItem("token"));
        document.cookie = `next-auth.session-token=${data.token}; path=/;`;
        toast.success("Login successful", {
          description: "You’ll be redirected to your dashboard shortly.",
        });
        router.push("/dashboard");
      } else {
        setOtpAttempts((prev) => prev + 1);
        toast.error(response.data.error || "Invalid OTP. Please try again.");
      }
    } catch (error) {
      console.error("OTP Verification Error:", error);
      setOtpAttempts((prev) => prev + 1);
      toast.error("OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-screen flex mx-auto items-center justify-center">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <FiArrowLeft className="h-4 w-4" />
          </Button>
        </div>

        <div className="mb-6">
          <p className="text-2xl md:text-4xl font-semibold">
            Confirm that it’s you
          </p>
          <p>Please enter your 6-digit OneToken code to proceed.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
            <InputOTP
              maxLength={6}
              value={value}
              onChange={(value) => {
                setValue(value);
                form.setValue("otp", value); // Sync OTP value with form state
              }}
            >
              {[...Array(6)].map((_, index) => (
                <InputOTPGroup key={index}>
                  <InputOTPSlot index={index} />
                </InputOTPGroup>
              ))}
            </InputOTP>

            <FormMessage>{form.formState.errors.otp?.message}</FormMessage>

            <Button
              className="w-full mt-4 bg-[#D22779] hover:text-[#D22779] hover:border hover:border-[#D22779]"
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
                "Submit"
              )}
            </Button>
          </form>
        </Form>

        {/* Dialog for too many login attempts */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent aria-describedby="user-block">
            <DialogHeader>
              <DialogTitle className="text-center">Access restricted</DialogTitle>
            </DialogHeader>
            <p className="text-center text-[#4E5D6C]">
              For security reasons, your account has been locked following
              failed login attempts. For assistance, contact admin.
            </p>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AuthenticationForm;
