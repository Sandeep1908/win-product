"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/utils"
import { Mail, Eye } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

// Mock data - replace with actual API calls
const initialContacts = [
  {
    _id: "1",
    name: "Rahul Sharma",
    email: "rahul@example.com",
    subject: "Payment Issue",
    message: "I made a payment but my tickets are not showing in my account. Please help.",
    status: "new" as const,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "2",
    name: "Priya Mehta",
    email: "priya@example.com",
    subject: "Raffle Question",
    message: "When will the next iPhone raffle be available? I've been waiting for one.",
    status: "read" as const,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "3",
    name: "Amit Kumar",
    email: "amit@example.com",
    subject: "Prize Delivery",
    message: "I won a raffle last week but haven't received any update about prize delivery.",
    status: "replied" as const,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState(initialContacts)
  const [selectedContact, setSelectedContact] = useState<(typeof initialContacts)[0] | null>(null)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "bg-amber-500/10 text-amber-600"
      case "read":
        return "bg-blue-500/10 text-blue-600"
      case "replied":
        return "bg-primary/10 text-primary"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Contact Messages</h1>
        <p className="mt-1 text-muted-foreground">Manage customer inquiries</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Messages</CardDescription>
            <CardTitle className="text-3xl">{contacts.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>New Messages</CardDescription>
            <CardTitle className="text-3xl text-amber-600">
              {contacts.filter((c) => c.status === "new").length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Awaiting Reply</CardDescription>
            <CardTitle className="text-3xl text-blue-600">
              {contacts.filter((c) => c.status === "read").length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Messages</CardTitle>
          <CardDescription>Click on a message to view details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-muted-foreground">
                  <th className="pb-3 font-medium">From</th>
                  <th className="pb-3 font-medium">Subject</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {contacts.map((contact) => (
                  <tr key={contact._id} className="text-sm">
                    <td className="py-4">
                      <div>
                        <p className="font-medium">{contact.name}</p>
                        <p className="text-muted-foreground">{contact.email}</p>
                      </div>
                    </td>
                    <td className="py-4 max-w-[200px] truncate">{contact.subject}</td>
                    <td className="py-4">
                      <Badge className={getStatusColor(contact.status)}>
                        {contact.status.charAt(0).toUpperCase() + contact.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-4 text-muted-foreground">{formatDate(contact.createdAt)}</td>
                    <td className="py-4">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedContact(contact)}>
                        <Eye className="mr-1 h-4 w-4" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedContact} onOpenChange={() => setSelectedContact(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedContact?.subject}</DialogTitle>
            <DialogDescription>
              From: {selectedContact?.name} ({selectedContact?.email})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg bg-muted p-4">
              <p className="whitespace-pre-wrap">{selectedContact?.message}</p>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Received: {selectedContact && formatDate(selectedContact.createdAt)}</span>
              <Badge className={selectedContact ? getStatusColor(selectedContact.status) : ""}>
                {selectedContact?.status}
              </Badge>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 bg-transparent" asChild>
                <a href={`mailto:${selectedContact?.email}?subject=Re: ${selectedContact?.subject}`}>
                  <Mail className="mr-2 h-4 w-4" />
                  Reply via Email
                </a>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
