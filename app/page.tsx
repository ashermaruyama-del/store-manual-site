"use client"

import { useState } from "react"
import { Dashboard } from "@/components/dashboard"
import { PasswordGate } from "@/components/password-gate"

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  if (!isAuthenticated) {
    return <PasswordGate onSuccess={() => setIsAuthenticated(true)} />
  }

  return <Dashboard />
}
