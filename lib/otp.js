export const sendOtp = async (email, otp) => {
    try {
      const response = await fetch("/api/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, otp }),
      });

      if (!response.ok) {
        throw new Error("Failed to send OTP.");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error sending OTP:", error);
      throw error;
    }
  };
