"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

const kycSchema = z.object({
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN format"),
  aadhaarNumber: z.string().regex(/^[0-9]{12}$/, "Invalid Aadhaar format"),
  address: z.string().min(10, "Address too short"),
  city: z.string().min(2, "City required"),
  state: z.string().min(2, "State required"),
  pincode: z.string().regex(/^[0-9]{6}$/, "Invalid pincode")
})

type KYCFormData = z.infer<typeof kycSchema>

export function KYCForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()
  
  const { register, handleSubmit, formState: { errors } } = useForm<KYCFormData>({
    resolver: zodResolver(kycSchema)
  })

  const onSubmit = async (data: KYCFormData) => {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/kyc/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      const result = await response.json()
      
      if (response.ok) {
        toast({ title: "Success", description: result.message })
      } else {
        toast({ title: "Error", description: result.error, variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to submit KYC", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>KYC Verification</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="panNumber">PAN Number</Label>
            <Input 
              {...register("panNumber")} 
              placeholder="ABCDE1234F"
              className="uppercase"
            />
            {errors.panNumber && <p className="text-red-500 text-sm">{errors.panNumber.message}</p>}
          </div>

          <div>
            <Label htmlFor="aadhaarNumber">Aadhaar Number</Label>
            <Input {...register("aadhaarNumber")} placeholder="123456789012" />
            {errors.aadhaarNumber && <p className="text-red-500 text-sm">{errors.aadhaarNumber.message}</p>}
          </div>

          <div>
            <Label htmlFor="address">Address</Label>
            <Input {...register("address")} placeholder="Full address" />
            {errors.address && <p className="text-red-500 text-sm">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">City</Label>
              <Input {...register("city")} />
              {errors.city && <p className="text-red-500 text-sm">{errors.city.message}</p>}
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input {...register("state")} />
              {errors.state && <p className="text-red-500 text-sm">{errors.state.message}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="pincode">Pincode</Label>
            <Input {...register("pincode")} placeholder="560001" />
            {errors.pincode && <p className="text-red-500 text-sm">{errors.pincode.message}</p>}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Submitting..." : "Submit KYC"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}