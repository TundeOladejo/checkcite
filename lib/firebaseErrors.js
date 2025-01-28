const firebaseErrorMessages = {
  "auth/user-not-found": "No account found with this email. Please sign up.",
  "auth/wrong-password": "Incorrect password. Please try again.",
  "auth/email-already-in-use": "This email is already in use. Use a different email.",
  "auth/weak-password": "Your password is too weak. Use at least 6 characters.",
  "auth/invalid-email": "Invalid email address. Please check and try again.",
  "auth/network-request-failed": "Network error. Check your internet connection.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
  "auth/user-mismatch": "This account does not match the provided credentials.",
  "auth/network-request-failed": "Network error. Please check your connection.",
  "auth/invalid-credential": "The provided credentials are invalid. Please try again.",
};

export function getFriendlyErrorMessage(errorCode) {
  return firebaseErrorMessages[errorCode] || "An unexpected error occurred. Please try again.";
}

export default firebaseErrorMessages;
