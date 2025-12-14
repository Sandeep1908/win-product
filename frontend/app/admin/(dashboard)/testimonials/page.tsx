"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, Check, X, Trash2, Eye, EyeOff } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchTestimonials()
  }, [])

  const fetchTestimonials = async () => {
    try {
      const res = await fetch('/api/admin/testimonials')
      if (res.ok) {
        const data = await res.json()
        setTestimonials(data.testimonials)
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to fetch testimonials", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async (id: string, updates: any) => {
    try {
      const res = await fetch('/api/admin/testimonials', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates })
      })

      if (res.ok) {
        toast({ title: "Success", description: "Testimonial updated" })
        fetchTestimonials()
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update testimonial", variant: "destructive" })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return

    try {
      const res = await fetch(`/api/admin/testimonials?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast({ title: "Success", description: "Testimonial deleted" })
        fetchTestimonials()
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete testimonial", variant: "destructive" })
    }
  }

  const pending = testimonials.filter(t => !t.isApproved)
  const approved = testimonials.filter(t => t.isApproved)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Testimonials Management</h1>
        <p className="text-muted-foreground">Review and manage user testimonials</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{testimonials.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pending.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{approved.length}</div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="space-y-6">
          {pending.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Pending Review ({pending.length})</h2>
              <div className="space-y-4">
                {pending.map((testimonial) => (
                  <Card key={testimonial._id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                            <Badge variant="secondary">Pending</Badge>
                          </div>
                          <p className="mb-3">{testimonial.content}</p>
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">{testimonial.userId?.name}</span> • {testimonial.userId?.email}
                            <span className="mx-2">•</span>
                            {new Date(testimonial.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleUpdate(testimonial._id, { isApproved: true })}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(testimonial._id)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {approved.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Approved ({approved.length})</h2>
              <div className="space-y-4">
                {approved.map((testimonial) => (
                  <Card key={testimonial._id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                            <Badge variant="default">Approved</Badge>
                            {testimonial.isPublic ? (
                              <Badge variant="outline"><Eye className="h-3 w-3 mr-1" />Public</Badge>
                            ) : (
                              <Badge variant="secondary"><EyeOff className="h-3 w-3 mr-1" />Hidden</Badge>
                            )}
                          </div>
                          <p className="mb-3">{testimonial.content}</p>
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">{testimonial.userId?.name}</span> • {testimonial.userId?.email}
                            <span className="mx-2">•</span>
                            {new Date(testimonial.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdate(testimonial._id, { isPublic: !testimonial.isPublic })}
                          >
                            {testimonial.isPublic ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdate(testimonial._id, { isApproved: false })}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(testimonial._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {testimonials.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">No testimonials yet</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
