"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { User, Trophy, Ticket, Calendar, Share2 } from "lucide-react"

interface SocialProfile {
  displayName: string
  bio: string
  isPublic: boolean
  totalWins: number
  totalTickets: number
  level: number
  joinedAt: string
  achievements: string[]
}

export default function SocialPage() {
  const [profile, setProfile] = useState<SocialProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    isPublic: true
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/social/profile')
      if (res.ok) {
        const data = await res.json()
        setProfile(data.profile)
        setFormData({
          displayName: data.profile.displayName,
          bio: data.profile.bio || '',
          isPublic: data.profile.isPublic
        })
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/social/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        const data = await res.json()
        setProfile(data.profile)
      }
    } catch (error) {
      console.error('Failed to update profile:', error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="animate-pulse space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-32 bg-muted rounded-lg" />
      ))}
    </div>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Social Profile</h1>
        <p className="text-muted-foreground">Manage your public profile and social settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">Display Name</Label>
              <Input
                id="displayName"
                value={formData.displayName}
                onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                placeholder="Your display name"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                placeholder="Tell others about yourself..."
                rows={3}
                maxLength={500}
              />
              <div className="text-xs text-muted-foreground text-right">
                {formData.bio.length}/500
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.isPublic}
                onCheckedChange={(checked) => setFormData({...formData, isPublic: checked})}
              />
              <Label>Public Profile</Label>
            </div>
            <p className="text-xs text-muted-foreground">
              When enabled, other users can view your profile and achievements
            </p>
            
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardContent>
        </Card>

        {profile && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-3 flex items-center justify-center">
                  <User className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-bold text-lg">{profile.displayName}</h3>
                <Badge variant="secondary">Level {profile.level}</Badge>
              </div>
              
              {profile.bio && (
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">{profile.bio}</p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="flex items-center justify-center gap-1 text-yellow-600">
                    <Trophy className="h-4 w-4" />
                    <span className="font-bold">{profile.totalWins}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">Wins</div>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-blue-600">
                    <Ticket className="h-4 w-4" />
                    <span className="font-bold">{profile.totalTickets}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">Tickets</div>
                </div>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs">
                  <Calendar className="h-3 w-3" />
                  Joined {new Date(profile.joinedAt).toLocaleDateString()}
                </div>
              </div>
              
              <Button variant="outline" size="sm" className="w-full">
                <Share2 className="h-4 w-4 mr-2" />
                Share Profile
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}