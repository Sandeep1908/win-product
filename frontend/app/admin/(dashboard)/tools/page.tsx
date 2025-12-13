"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Download, Upload, Database, FileText, Users, Ticket } from "lucide-react"

export default function AdminToolsPage() {
  const [loading, setLoading] = useState(false)
  const [bulkRaffles, setBulkRaffles] = useState("")

  const exportData = async (type: string) => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: `export_${type}` })
      })
      
      if (response.ok) {
        const data = await response.json()
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${type}_export_${new Date().toISOString().split('T')[0]}.json`
        a.click()
      }
    } catch (error) {
      console.error("Export failed:", error)
    } finally {
      setLoading(false)
    }
  }

  const backupDatabase = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "backup_data" })
      })
      
      if (response.ok) {
        const data = await response.json()
        const blob = new Blob([JSON.stringify(data.backup, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `winsphere_backup_${new Date().toISOString().split('T')[0]}.json`
        a.click()
      }
    } catch (error) {
      console.error("Backup failed:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin Tools</h1>
        <p className="mt-1 text-muted-foreground">
          Bulk operations and data management tools
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Export Data
            </CardTitle>
            <CardDescription>Download data for analysis or backup</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              onClick={() => exportData('users')} 
              disabled={loading}
              variant="outline" 
              className="w-full justify-start"
            >
              <Users className="mr-2 h-4 w-4" />
              Export Users
            </Button>
            <Button 
              onClick={() => exportData('tickets')} 
              disabled={loading}
              variant="outline" 
              className="w-full justify-start"
            >
              <Ticket className="mr-2 h-4 w-4" />
              Export Tickets
            </Button>
            <Button 
              onClick={backupDatabase} 
              disabled={loading}
              variant="outline" 
              className="w-full justify-start"
            >
              <Database className="mr-2 h-4 w-4" />
              Full Database Backup
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Database</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">Online</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Payment Gateway</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}