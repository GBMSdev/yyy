import React from 'react'
import { Button } from './ui/Button'
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Monitor, 
  MonitorOff,
  PhoneOff,
  MessageSquare,
  Users,
  Settings,
  Share
} from 'lucide-react'

interface MeetingControlsProps {
  isVideoEnabled: boolean
  isAudioEnabled: boolean
  isScreenSharing: boolean
  onToggleVideo: () => void
  onToggleAudio: () => void
  onToggleScreenShare: () => void
  onToggleChat: () => void
  onToggleParticipants: () => void
  onLeaveMeeting: () => void
  onShareMeeting: () => void
  participantCount: number
}

export const MeetingControls: React.FC<MeetingControlsProps> = ({
  isVideoEnabled,
  isAudioEnabled,
  isScreenSharing,
  onToggleVideo,
  onToggleAudio,
  onToggleScreenShare,
  onToggleChat,
  onToggleParticipants,
  onLeaveMeeting,
  onShareMeeting,
  participantCount
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between max-w-6xl mx-auto">
        {/* Left side - Meeting info */}
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium">{participantCount}</span> participants
          </div>
        </div>

        {/* Center - Main controls */}
        <div className="flex items-center gap-2">
          <Button
            variant={isAudioEnabled ? 'secondary' : 'danger'}
            size="md"
            onClick={onToggleAudio}
            className="rounded-full w-12 h-12 p-0"
          >
            {isAudioEnabled ? <Mic size={20} /> : <MicOff size={20} />}
          </Button>

          <Button
            variant={isVideoEnabled ? 'secondary' : 'danger'}
            size="md"
            onClick={onToggleVideo}
            className="rounded-full w-12 h-12 p-0"
          >
            {isVideoEnabled ? <Video size={20} /> : <VideoOff size={20} />}
          </Button>

          <Button
            variant={isScreenSharing ? 'primary' : 'secondary'}
            size="md"
            onClick={onToggleScreenShare}
            className="rounded-full w-12 h-12 p-0"
          >
            {isScreenSharing ? <MonitorOff size={20} /> : <Monitor size={20} />}
          </Button>

          <Button
            variant="danger"
            size="md"
            onClick={onLeaveMeeting}
            className="rounded-full w-12 h-12 p-0 ml-4"
          >
            <PhoneOff size={20} />
          </Button>
        </div>

        {/* Right side - Additional controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="md"
            onClick={onShareMeeting}
            className="rounded-lg"
          >
            <Share size={18} className="mr-2" />
            Share
          </Button>

          <Button
            variant="ghost"
            size="md"
            onClick={onToggleParticipants}
            className="rounded-lg"
          >
            <Users size={18} className="mr-2" />
            Participants
          </Button>

          <Button
            variant="ghost"
            size="md"
            onClick={onToggleChat}
            className="rounded-lg"
          >
            <MessageSquare size={18} className="mr-2" />
            Chat
          </Button>

          <Button
            variant="ghost"
            size="md"
            className="rounded-full w-10 h-10 p-0"
          >
            <Settings size={18} />
          </Button>
        </div>
      </div>
    </div>
  )
}