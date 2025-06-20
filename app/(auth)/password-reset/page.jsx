'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from "next/image"
import Link from "next/link"
import PasswordResetForm from '@/components/PasswordResetForm'

const PasswordResetPage = () => {
  const supabase = createClient()
  const router = useRouter()
  const [sessionRestored, setSessionRestored] = useState(false)
  const [tokenError, setTokenError] = useState(false)

  useEffect(() => {
    const hash = window.location.hash
    const params = new URLSearchParams(hash.slice(1))
    const access_token = params.get("access_token")
    const refresh_token = params.get("refresh_token")

    if (access_token && refresh_token) {
      supabase.auth
        .setSession({ access_token, refresh_token })
        .then(({ error }) => {
          if (error) {
            console.error("Session restoration error:", error.message)
            setTokenError(true)
          } else {
            setSessionRestored(true)
          }
        })
    } else {
      console.warn("Missing tokens in URL")
      setTokenError(true)
    }
  }, [])

  if (tokenError) {
    return (
      <div className="h-screen flex flex-col items-center justify-center px-4 text-center">
        <Image src="/logo.svg" width={144} height={65} alt="Checkcite Logo" />
        <h2 className="text-xl font-semibold mt-6 text-red-600">Invalid or expired reset link.</h2>
        <p className="mt-2 text-gray-600">Please request a new password reset.</p>
        <Link href="/forgot-password" className="mt-4 text-blue-600 underline">
          Go to Forgot Password
        </Link>
      </div>
    )
  }

  if (!sessionRestored) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-600">
        <p>Restoring session...</p>
      </div>
    )
  }

  return (
    <div className="h-screen p-6 mx-auto flex flex-col gap-4">
      <div className="container mx-auto flex gap-12 items-center justify-between md:justify-start">
        <Link href="/">
          <Image
            src={"/logo.svg"}
            width={144}
            height={65}
            alt="Checkcite logo"
          />
        </Link>
      </div>
      <PasswordResetForm />
    </div>
  )
}

const Page = () => (
  <Suspense fallback={<p>Loading...</p>}>
    <PasswordResetPage />
  </Suspense>
)

export default Page
