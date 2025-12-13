export default function KYCTestPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">KYC Test - Direct Route</h1>
      <p>If you can see this page, routing works.</p>
      <div className="mt-4 space-y-2">
        <p><a href="/dashboard" className="text-blue-600 hover:underline">← Back to Dashboard</a></p>
        <p><a href="/dashboard/kyc" className="text-blue-600 hover:underline">Try KYC Page</a></p>
      </div>
    </div>
  )
}