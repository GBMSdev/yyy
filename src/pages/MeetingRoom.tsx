import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { VideoGrid } from '../components/VideoGrid'
import { MeetingControls } from '../components/MeetingControls'
import { ChatPanel } from '../components/ChatPanel'
import { ParticipantsPanel } from '../components/ParticipantsPanel'
import { useWebRTC } from '../hooks/useWebRTC'
import { supabase, Meeting, Participant } from '../lib/supabase'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

export const MeetingRoom: React.FC = () => {
  const { code } = useParams<{ code: string }>()
  const navigate = useNavigate()
  
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [currentParticipant, setCurrentParticipant] = useState<Participant | null>(null)
  const [isJoined, setIsJoined] = useState(false)
  const [joinForm, setJoinForm] = useState({ name: '', password: '' })
  const [showChat, setShowChat] = useState(false)
  const [showParticipants, setShowParticipants] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const {
    localVideoRef,
    peers,
    isVideoEnabled,
    isAudioEnabled,
    isScreenSharing,
    toggleVideo,
    toggleAudio,
    startScreenShare,
    stopScreenShare
  } = useWebRTC(code || '', currentParticipant?.id || '')

  // Load meeting and setup subscriptions
  useEffect(() => {
    if (!code) {
      navigate('/')
      return
    }

    loadMeeting()
  }, [code])

  // Subscribe to participants changes
  useEffect(() => {
    if (!meeting) return

    loadParticipants()

    const channel = supabase
      .channel(`meeting:${meeting.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'participants',
          filter: `meeting_id=eq.${meeting.id}`
        },
        () => {
          loadParticipants()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [meeting])

  const loadMeeting = async () => {
    try {
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .eq('meeting_code', code)
        .eq('is_active', true)
        .single()

      if (error || !data) {
        setError('Meeting not found or has ended')
        return
      }

      setMeeting(data)
    } catch (error) {
      console.error('Error loading meeting:', error)
      setError('Error loading meeting')
    } finally {
      setIsLoading(false)
    }
  }

  const loadParticipants = async () => {
    if (!meeting) return

    const { data, error } = await supabase
      .from('participants')
      .select('*')
      .eq('meeting_id', meeting.id)
      .neq('status', 'left')
      .order('joined_at', { ascending: true })

    if (error) {
      console.error('Error loading participants:', error)
      return
    }

    setParticipants(data || [])
  }

  const joinMeeting = async () => {
    if (!meeting || !joinForm.name.trim()) return

    // Check password if required
    if (meeting.access_level === 'password' && meeting.password !== joinForm.password) {
      setError('Incorrect password')
      return
    }

    try {
      const { data, error } = await supabase
        .from('participants')
        .insert({
          meeting_id: meeting.id,
          name: joinForm.name.trim(),
          role: participants.length === 0 ? 'host' : 'participant'
        })
        .select()
        .single()

      if (error) throw error

      setCurrentParticipant(data)
      setIsJoined(true)
      setError(null)

      // Log the join event
      await supabase
        .from('meeting_logs')
        .insert({
          meeting_id: meeting.id,
          participant_id: data.id,
          action_type: 'join',
          details: { name: data.name }
        })

    } catch (error) {
      console.error('Error joining meeting:', error)
      setError('Error joining meeting')
    }
  }

  const leaveMeeting = async () => {
    if (!currentParticipant || !meeting) return

    try {
      // Update participant status
      await supabase
        .from('participants')
        .update({ 
          status: 'left',
          left_at: new Date().toISOString()
        })
        .eq('id', currentParticipant.id)

      // Log the leave event
      await supabase
        .from('meeting_logs')
        .insert({
          meeting_id: meeting.id,
          participant_id: currentParticipant.id,
          action_type: 'leave',
          details: { name: currentParticipant.name }
        })

      navigate('/')
    } catch (error) {
      console.error('Error leaving meeting:', error)
    }
  }

  const shareMeeting = () => {
    const meetingUrl = `${window.location.origin}/meet/${code}`
    navigator.clipboard.writeText(meetingUrl)
    // You could show a toast notification here
    alert('Meeting link copied to clipboard!')
  }

  const toggleScreenShare = () => {
    if (isScreenSharing) {
      stopScreenShare()
    } else {
      startScreenShare()
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading meeting...</div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">{error}</div>
          <Button onClick={() => navigate('/')} variant="primary">
            Go Home
          </Button>
        </div>
      </div>
    )
  }

  // Join form
  if (!isJoined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 max-w-md w-full border border-white/20">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Join Meeting</h1>
            <p className="text-gray-300">
              {meeting?.title} • {participants.length} participants
            </p>
          </div>

          <div className="space-y-4">
            <Input
              label="Your Name"
              placeholder="Enter your name"
              value={joinForm.name}
              onChange={(e) => setJoinForm(prev => ({ ...prev, name: e.target.value }))}
              className="bg-white/10 border-white/20 text-white placeholder-gray-400"
            />

            {meeting?.access_level === 'password' && (
              <Input
                label="Meeting Password"
                type="password"
                placeholder="Enter password"
                value={joinForm.password}
                onChange={(e) => setJoinForm(prev => ({ ...prev, password: e.target.value }))}
                className="bg-white/10 border-white/20 text-white placeholder-gray-400"
              />
            )}

            {error && (
              <div className="text-red-400 text-sm text-center">
                {error}
              </div>
            )}

            <Button
              onClick={joinMeeting}
              variant="primary"
              size="lg"
              className="w-full"
              disabled={!joinForm.name.trim()}
            >
              Join Meeting
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-gray-900 flex relative">
      {/* Main Video Area */}
      <div className={`flex-1 flex flex-col ${(showChat || showParticipants) ? 'mr-80' : ''}`}>
        <VideoGrid
          localVideoRef={localVideoRef}
          localParticipant={currentParticipant!}
          peers={peers}
          participants={participants.filter(p => p.id !== currentParticipant?.id)}
          isVideoEnabled={isVideoEnabled}
          isAudioEnabled={isAudioEnabled}
        />
      </div>

      {/* Chat Panel */}
      {showChat && (
        <ChatPanel
          meetingId={meeting!.id}
          currentParticipant={currentParticipant!}
          participants={participants}
          onClose={() => setShowChat(false)}
        />
      )}

      {/* Participants Panel */}
      {showParticipants && (
        <ParticipantsPanel
          participants={participants}
          currentParticipant={currentParticipant!}
          onClose={() => setShowParticipants(false)}
        />
      )}

      {/* Meeting Controls */}
      <MeetingControls
        isVideoEnabled={isVideoEnabled}
        isAudioEnabled={isAudioEnabled}
        isScreenSharing={isScreenSharing}
        onToggleVideo={toggleVideo}
        onToggleAudio={toggleAudio}
        onToggleScreenShare={toggleScreenShare}
        onToggleChat={() => setShowChat(!showChat)}
        onToggleParticipants={() => setShowParticipants(!showParticipants)}
        onLeaveMeeting={leaveMeeting}
        onShareMeeting={shareMeeting}
        participantCount={participants.length}
      />
    </div>
  )
}