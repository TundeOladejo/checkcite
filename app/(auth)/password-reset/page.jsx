'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from "next/image"
import Link from "next/link"
import PasswordRestForm from '@/components/PasswordRestForm'

const PasswordResetPage = () => {
  const supabase = createClient()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [tokenValid, setTokenValid] = useState(false)
  const [checkingToken, setCheckingToken] = useState(true)

  useEffect(() => {
    const code = searchParams.get('code')

    if (code) {
      setTokenValid(true)
    } else {
      setTokenValid(false)
    }

    setCheckingToken(false)
  }, [searchParams])

  if (checkingToken) {
    return (
      <div className="h-screen flex items-center justify-center text-[#D22779]">
        <p>Verifying reset link...</p>
      </div>
    )
  }

  if (!tokenValid) {
    return (
      <div className="h-screen flex flex-col items-center justify-center px-4 text-center">
        <Image src="/logo.svg" width={144} height={65} alt="Checkcite Logo" />
        <h2 className="text-xl font-semibold mt-6 text-red-600">Invalid or expired reset link.</h2>
        <p className="mt-2 text-gray-600">Please request a new password reset.</p>
        <Link href="/forgot-password" className="mt-4 bg-[#D22779] py-3 px-5 rounded-md text-white">
          Go to Forgot Password
        </Link>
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
      <PasswordRestForm />
    </div>
  )
}

const Page = () => (
  <Suspense fallback={<p>Loading...</p>}>
    <PasswordResetPage />
  </Suspense>
)

export default Page
