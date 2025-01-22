"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Image from "next/image";
import { z } from "zod";
import { toast } from "sonner";
import { sendOtp } from "../lib/otp";
import CustomIcons from "./CustomIcons";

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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";
import Link from "next/link";

const LoginForm = ({ forgotPasswordLink }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false); // Dialog state
  const [loading, setLoading] = useState(false); // Loading state
  const router = useRouter();

  const formSchema = z.object({
    email: z
      .string()
      .email("Invalid email address. Please check and try again")
      .nonempty("Email is required"),
    password: z.string().min(6, {
      message: "Password must be at least 6 characters.",
    }),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleSubmit = async (data) => {
    if (loginAttempts >= 3) {
      setIsDialogOpen(true);
      return;
    }

    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      await sendOtp(data.email, otp);
      toast.success("OTP sent to your email. Please check your inbox.");

      // Store email in localStorage
      localStorage.setItem("userEmail", data.email);

      router.push("/login/authentication");
    } catch (error) {
      console.log("Error details:", error);

      // Set specific error message in form state for email or password field
      if (error.code === "auth/invalid-credential") {
        form.setError("password", {
          type: "manual",
          message: "Invalid login credentials.  Please try again. Note that you’ll be locked out after 3 wrong attempts.",
        });
      } else if (error.code === "auth/wrong-password") {
        form.setError("password", {
          type: "manual",
          message: "Incorrect password. Please try again.",
        });
      } else if (error.code === "auth/user-not-found") {
        form.setError("email", {
          type: "manual",
          message: "No user found with this email. Please check and try again.",
        });
      } else {
        form.setError("password", {
          type: "manual",
          message: "Failed to send OTP. Please try again.",
        });
      }

      setLoginAttempts((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex mx-auto items-center justify-center">
      <div className="w-full max-w-sm">
        <p className="text-4xl font-semibold mb-6">
          Log in to your checkCITE account
        </p>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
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
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="password">
                    Password <span className="text-red-600">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-3 flex items-center text-sm text-black hover:underline"
                      >
                        {showPassword ? <CustomIcons name="eyeClose" size={24} /> : <CustomIcons name="eyeOpen" size={24} />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Button with loading state */}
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
                "Log In"
              )}
            </Button>
          </form>
        </Form>

        {/* Dialog for too many login attempts */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent aria-describedby="user-block">
            <p className="flex justify-center items-center">
              <Image
                src="/user-block.svg"
                alt="Image"
                width="80"
                height="80"
              />
            </p>
            <DialogHeader>
              <DialogTitle className="text-center">
                Access restricted
              </DialogTitle>
            </DialogHeader>
            <p className="text-center text-[#4E5D6C]">
              For security reasons, your account has been locked following
              failed login attempts. For assistance, contact admin.
            </p>
          </DialogContent>
        </Dialog>

        <div className="w-full flex justify-between gap-4 mt-2">
          <Link href={forgotPasswordLink} className="text-[#D22779] underline text-sm italic">
            forgot-password?
          </Link>
          {/* <p className="text-sm">
            No account yet?{" "}
            <Link href={registerLink} className="text-sky-600 underline text-sm">
              Register
            </Link>
          </p> */}
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
