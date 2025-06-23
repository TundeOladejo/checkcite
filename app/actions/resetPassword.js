'use server';

import { sendResetPasswordEmail } from '@/utils/supabaseActions';

export async function resetPasswordAction(prevState, formData) {
  try {
    const email = formData.get('email');

    if (!email) {
      return { error: 'Email is required' };
    }

    const result = await sendResetPasswordEmail(email);

    console.log("result", result)

    if (result.error) {
      if (result.error.toLowerCase().includes('email')) {
        return { error: 'Email not found. Please check and try again.' };
      }

      return { error: result.error };
    }

    return { success: 'Password reset email sent!' };
  } catch (err) {
    return { error: 'Something went wrong. Please try again later.' };
  }
}
