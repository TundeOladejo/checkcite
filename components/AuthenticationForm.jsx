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
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

const formSchema = z.object({
  otp: z
    .string()
    .length(6, { message: "OTP must be exactly 6 digits." })
    .regex(/^\d+$/, { message: "OTP must contain only numbers." }),
});

const AuthenticationForm = () => {
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { otp: "" },
  });

  const fetchUserRole = async (email) => {
    const invitesRef = collection(db, "invites");
    const q = query(invitesRef, where("email", "==", email));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const inviteData = querySnapshot.docs[0].data();
      localStorage.setItem("userRole", inviteData.role);
      return inviteData.role;
    }
    console.warn("No invite found for the given email.");
    return null;
  };

  const handleSubmit = async (data) => {
    if (otpAttempts >= 3) {
      setIsDialogOpen(true);
      return;
    }

    setLoading(true);

    try {
      const email = localStorage.getItem("userEmail");
      const response = await axios.post("/api/verify-otp", { email, otp: data.otp });

      if (response.status === 200 && response.data.message === "OTP verified successfully!") {
        const role = await fetchUserRole(email);

        localStorage.setItem("token", response.data.token);
        document.cookie = `next-auth.session-token=${response.data.token}; path=/;`;

        toast.success("Login successful", {
          description: "You’ll be redirected shortly.",
        });

        // Role-based redirection
        if (role === "inspector") {
          router.push("/inspections");
        } else if (role === "handler") {
          router.push("/issues");
        } else {
          router.push("/dashboard");
        }
      } else {
        handleOtpError(response.data.error);
      }
    } catch (error) {
      console.error("OTP Verification Error:", error);
      handleOtpError();
    } finally {
      setLoading(false);
    }
  };


  const handleOtpError = (error = "Invalid OTP. Please try again.") => {
    setOtpAttempts((prev) => prev + 1);
    toast.error(error);
  };

  return (
    <div className="w-full h-screen flex items-center justify-center">
      <div className="w-full max-w-md">
        <Button variant="outline" size="icon" onClick={() => router.back()} className="mb-8">
          <FiArrowLeft className="h-4 w-4" />
        </Button>

        <div className="mb-6">
          <p className="text-2xl md:text-4xl font-semibold">Confirm that it’s you</p>
          <p>Please enter your 6-digit OneToken code to proceed.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
            <InputOTP
              maxLength={6}
              value={form.watch("otp")}
              onChange={(value) => form.setValue("otp", value)}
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

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-center">Access restricted</DialogTitle>
            </DialogHeader>
            <p className="text-center text-[#4E5D6C]">
              Your account has been locked due to failed login attempts. Contact admin for assistance.
            </p>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AuthenticationForm;
