"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Form, FormMessage } from "@/components/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { FiArrowLeft } from "react-icons/fi";

import React from "react";

const AuthenticationForm = () => {
  const [value, setValue] = React.useState("");
  const router = useRouter();

  const formSchema = z.object({
    otp: z
      .string()
      .min(6, { message: "OTP must be exactly 6 digits." })
      .max(6, { message: "OTP must be exactly 6 digits." })
      .regex(/^\d+$/, { message: "OTP must contain only numbers." }),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      otp: "",
    },
  });

  const handleSubmit = async (data) => {
    console.log(data);
    toast.success("Login successful", {
      description: "You’ll be redirected to your dashboard shortly.",
    });
    window.location.href = "/dashboard";
  };

  return (
    <div className="w-full h-screen flex mx-auto items-center justify-center">
      <div className="w-full max-w-md h-4/5">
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
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-8"
          >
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
            >
              Submit
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default AuthenticationForm;
