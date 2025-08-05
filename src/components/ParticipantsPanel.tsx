import React, { useState } from 'react'
import { Button } from './ui/Button'
import { Participant } from '../lib/supabase'
import { 
  X, 
  Crown, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Hand,
  MoreVertical,
  UserMinus,
  UserCheck
} from 'lucide-react'

interface ParticipantsPanelProps {
  participants: Participant[]
  currentParticipant: Participant
  onClose: () => void
  onRemoveParticipant?: (participantId: string) => void
  onMuteParticipant?: (participantId: string) => void
}

export const ParticipantsPanel: React.FC<ParticipantsPanelProps> = ({
  participants,
  currentParticipant,
  onClose,
  onRemoveParticipant,
  onMuteParticipant
}) => {
  const [selectedParticipant, setSelectedParticipant] = useState<string | null>(null)
  
  const isHost = currentParticipant.role === 'host'
  const totalParticipants = participants.length

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'talking':
        return 'text-green-600 dark:text-green-400'
      case 'active':
        return 'text-blue-600 dark:text-blue-400'
      case 'idle':
        return 'text-yellow-600 dark:text-yellow-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'talking':
        return 'Speaking'
      case 'active':
        return 'Active'
      case 'idle':
        return 'Idle'
      default:
        return 'Unknown'
    }
  }

  return (
    <div className="w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Participants
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {totalParticipants} in meeting
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="p-1">
          <X size={20} />
        </Button>
      </div>

      {/* Host Controls */}
      {isHost && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" className="flex-1">
              <Mic size={16} className="mr-2" />
              Mute All
            </Button>
            <Button variant="secondary" size="sm" className="flex-1">
              <UserCheck size={16} className="mr-2" />
              Admit All
            </Button>
          </div>
        </div>
      )}

      {/* Participants List */}
      <div className="flex-1 overflow-y-auto">
        {participants.map((participant) => {
          const isCurrentUser = participant.id === currentParticipant.id
          const canManage = isHost && !isCurrentUser

          return (
            <div
              key={participant.id}
              className="p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {participant.name.charAt(0).toUpperCase()}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {participant.name}
                        {isCurrentUser && ' (You)'}
                      </span>
                      {participant.role === 'host' && (
                        <Crown size={16} className="text-yellow-500" />
                      )}
                    </div>
                    <div className={`text-sm ${getStatusColor(participant.status)}`}>
                      {getStatusText(participant.status)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Audio/Video Status */}
                  <div className="flex gap-1">
                    <div className={`p-1 rounded ${participant.is_audio_on ? 'text-green-600' : 'text-red-600'}`}>
                      {participant.is_audio_on ? <Mic size={16} /> : <MicOff size={16} />}
                    </div>
                    <div className={`p-1 rounded ${participant.is_video_on ? 'text-green-600' : 'text-red-600'}`}>
                      {participant.is_video_on ? <Video size={16} /> : <VideoOff size={16} />}
                    </div>
                  </div>

                  {/* Hand Raised */}
                  {participant.status === 'talking' && (
                    <Hand size={16} className="text-yellow-500" />
                  )}

                  {/* Host Controls */}
                  {canManage && (
                    <div className="relative">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedParticipant(
                          selectedParticipant === participant.id ? null : participant.id
                        )}
                        className="p-1"
                      >
                        <MoreVertical size={16} />
                      </Button>

                      {selectedParticipant === participant.id && (
                        <div className="absolute right-0 top-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 py-1 min-w-[150px]">
                          <button
                            onClick={() => {
                              onMuteParticipant?.(participant.id)
                              setSelectedParticipant(null)
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-sm"
                          >
                            <MicOff size={16} />
                            Mute
                          </button>
                          <button
                            onClick={() => {
                              onRemoveParticipant?.(participant.id)
                              setSelectedParticipant(null)
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-sm text-red-600 dark:text-red-400"
                          >
                            <UserMinus size={16} />
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Join Time */}
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Joined {new Date(participant.joined_at).toLocaleTimeString()}
              </div>
            </div>
          )
        })}
      </div>

      {/* Invite More */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <Button variant="primary" className="w-full">
          Invite Others
        </Button>
      </div>
    </div>
  )
}