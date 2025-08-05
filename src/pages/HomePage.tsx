import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { supabase, generateMeetingCode } from '../lib/supabase'
import { Video, Users, Shield, Zap, Clock, Globe } from 'lucide-react'

export const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const [meetingCode, setMeetingCode] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [isJoining, setIsJoining] = useState(false)

  const createNewMeeting = async () => {
    setIsCreating(true)
    try {
      const newCode = generateMeetingCode()
      
      const { data, error } = await supabase
        .from('meetings')
        .insert({
          meeting_code: newCode,
          title: 'Quick Meeting',
          access_level: 'public'
        })
        .select()
        .single()

      if (error) throw error

      navigate(`/meet/${newCode}`)
    } catch (error) {
      console.error('Error creating meeting:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const joinMeeting = async () => {
    if (!meetingCode.trim()) return
    
    setIsJoining(true)
    try {
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .eq('meeting_code', meetingCode.trim())
        .eq('is_active', true)
        .single()

      if (error || !data) {
        alert('Meeting not found or inactive')
        return
      }

      navigate(`/meet/${meetingCode.trim()}`)
    } catch (error) {
      console.error('Error joining meeting:', error)
      alert('Error joining meeting')
    } finally {
      setIsJoining(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Video className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  PulseMeet
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Where every millisecond counts
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button variant="ghost">Sign In</Button>
              <Button variant="primary">Sign Up</Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
            High-Performance Video Meetings
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
            Experience crystal-clear video calls with ultra-low latency, real-time collaboration, 
            and enterprise-grade security. Built for the future of remote work.
          </p>

          {/* Meeting Actions */}
          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl p-8 max-w-md mx-auto border border-gray-200 dark:border-gray-700">
            <div className="space-y-4">
              <Button
                onClick={createNewMeeting}
                variant="primary"
                size="lg"
                className="w-full"
                disabled={isCreating}
              >
                {isCreating ? 'Creating...' : 'Start New Meeting'}
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white/60 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400">
                    or
                  </span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Input
                  placeholder="Enter meeting code"
                  value={meetingCode}
                  onChange={(e) => setMeetingCode(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && joinMeeting()}
                  className="flex-1"
                />
                <Button
                  onClick={joinMeeting}
                  variant="secondary"
                  disabled={!meetingCode.trim() || isJoining}
                >
                  {isJoining ? 'Joining...' : 'Join'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
              <Zap className="text-purple-600 dark:text-purple-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Ultra-Low Latency
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Experience real-time communication with less than 100ms latency for seamless conversations.
            </p>
          </div>

          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-4">
              <Users className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Scale to 30+ Participants
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Host large meetings with up to 30 participants without compromising on quality.
            </p>
          </div>

          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-4">
              <Shield className="text-green-600 dark:text-green-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Enterprise Security
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              End-to-end encryption and privacy-first design keeps your conversations secure.
            </p>
          </div>

          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center mb-4">
              <Clock className="text-indigo-600 dark:text-indigo-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Instant Access
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Join meetings in seconds with no downloads required. Works on any device, anywhere.
            </p>
          </div>

          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center mb-4">
              <Globe className="text-orange-600 dark:text-orange-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Global Infrastructure
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Optimized global network ensures consistent performance worldwide.
            </p>
          </div>

          <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900 rounded-lg flex items-center justify-center mb-4">
              <Video className="text-pink-600 dark:text-pink-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              HD Video Quality
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Crystal-clear 1080p video with adaptive quality based on your connection.
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-12 text-white">
          <h3 className="text-3xl font-bold mb-4">
            Ready to revolutionize your meetings?
          </h3>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of teams already using PulseMeet for their daily collaboration.
          </p>
          <Button
            onClick={createNewMeeting}
            variant="secondary"
            size="lg"
            className="bg-white text-purple-600 hover:bg-gray-100"
          >
            Start Your First Meeting
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600 dark:text-gray-400">
            <p>Built with ❤️ by Aftab Alam | @aftabxsty</p>
            <p className="mt-2 text-sm">
              "Built not just to compete with the best, but to define the next."
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}