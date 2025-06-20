'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from "next/image";
import Link from "next/link";
import PasswordRestForm from '@/components/PasswordRestForm'

const PasswordResetPage = () => {
  const supabase = createClient()
  const router = useRouter()
  const [sessionRestored, setSessionRestored] = useState(false)

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const access_token = hashParams.get('access_token');
    const refresh_token = hashParams.get('refresh_token');
    const type = hashParams.get('type');

    if (type === 'recovery' && access_token && refresh_token) {
      supabase.auth.setSession({
        access_token,
        refresh_token,
      }).then(({ error }) => {
        if (error) {
          console.error("Session exchange failed:", error.message);
        }
        setSessionRestored(true);
      });
    } else {
      console.warn("No valid recovery token found.");
    }
  }, []);

  if (!sessionRestored) {
    return <div>Loading...</div>
  }

  return (
    <div className="h-screen p-6 mx-auto flex flex-col gap-4">
      <div className="container mx-auto flex gap-12 items-center justify-between md:justify-start">
        <Link href="/">
          <Image
            src={"/logo.svg"}
            width={144}
            height={65}
            alt="checkCITE's logo"
          />
        </Link>
      </div>
      <PasswordRestForm />
    </div>
  );
};

const Page = () => {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <PasswordResetPage />
    </Suspense>
  );
};

export default Page;
