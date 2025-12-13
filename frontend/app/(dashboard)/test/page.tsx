"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function TestPage() {
  const [result, setResult] = useState("")

  const testKYCSubmit = async () => {
    try {
      const response = await fetch('/api/kyc/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          panNumber: "ABCDE1234F",
          aadhaarNumber: "123456789012",
          address: "123 Test Street",
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560001"
        })
      })
      const data = await response.json()
      setResult(JSON.stringify(data, null, 2))
    } catch (error) {
      setResult("Error: " + error)
    }
  }

  const testKYCStatus = async () => {
    try {
      const response = await fetch('/api/kyc/status')
      const data = await response.json()
      setResult(JSON.stringify(data, null, 2))
    } catch (error) {
      setResult("Error: " + error)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">KYC Test Page</h1>
      
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Test KYC Submit</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={testKYCSubmit}>Submit Test KYC</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Test KYC Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={testKYCStatus}>Check KYC Status</Button>
          </CardContent>
        </Card>
      </div>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Result</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm bg-gray-100 p-4 rounded overflow-auto">
              {result}
            </pre>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Direct Links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div><a href="/dashboard/kyc" className="text-blue-600 hover:underline">Go to KYC Page</a></div>
          <div><a href="/api/kyc/status" className="text-blue-600 hover:underline">KYC Status API</a></div>
          <div><a href="/api/legal?type=terms" className="text-blue-600 hover:underline">Terms & Conditions</a></div>
        </CardContent>
      </Card>
    </div>
  )
}