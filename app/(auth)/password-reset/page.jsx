'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from "next/image";
import Link from "next/link";
import PasswordRestForm from '@/components/PasswordRestForm'

const PasswordResetPage = () => {
  const supabase = createClient()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [sessionRestored, setSessionRestored] = useState(false)

  useEffect(() => {
    const code = searchParams.get('code')

    if (code) {
      supabase.auth
        .exchangeCodeForSession(code)
        .then(({ error }) => {
          if (error) {
            console.error('Session exchange failed', error)
          }
          setSessionRestored(true)
        })
    } else {
      console.warn('No code in URL')
    }
  }, [searchParams])

  if (!sessionRestored) {
    return <div>Loading...</div> // Or a spinner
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
          ></Image>
        </Link>
      </div>
      <PasswordRestForm />
    </div>
  );
};

const Page = () => {
  
  return (
      <Suspense fallback={<p>Loading...</p>}>
        {" "}
        {/* Suspense boundary added here */}
        <PasswordResetPage />
      </Suspense>
    );
}

export default Page
