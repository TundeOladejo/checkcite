'use client'

import { useEffect, useState } from 'react'

export default function MaintenancePage() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const timeout = setTimeout(() => setShow(true), 100)
    return () => clearTimeout(timeout)
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4 text-center overflow-hidden">
      {/* Main Content */}
      <main
        className={`transition-all duration-700 ease-out transform ${
          show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        } flex flex-col items-center justify-center`}
      >
        <img
          src="/maintenance.svg"
          alt="Site under maintenance"
          className="w-64 h-64 mb-6 animate-bounce-slow"
        />
        <h1 className="text-4xl font-bold text-[#D22779] mb-4 animate-fade-in-up">
          🚧 Quick Tune-Up In Progress!
        </h1>
        <p className="text-xl text-gray-700 max-w-xl mb-2 animate-fade-in-up delay-200">
          Hi there! <strong>CheckCITE</strong> is undergoing a little scheduled maintenance to keep things running smoothly and securely. We&apos;ll be back online and better than ever by <strong>Tuesday</strong>.
        </p>
        <p className="text-lg text-gray-500 animate-fade-in-up delay-400">
          Thanks for your patience and see you soon!
        </p>
      </main>

      {/* Tailwind Custom Animations */}
      <style jsx>{`
        .animate-bounce-slow {
          animation: bounce 2.5s infinite;
        }

        .animate-fade-in-up {
          opacity: 0;
          transform: translateY(10px);
          animation: fadeInUp 0.8s forwards;
        }

        .delay-200 {
          animation-delay: 0.2s;
        }

        .delay-400 {
          animation-delay: 0.4s;
        }

        @keyframes fadeInUp {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-15px);
          }
        }
      `}</style>
    </div>
  )
}
