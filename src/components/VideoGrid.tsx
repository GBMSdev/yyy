import React from 'react'
import { PeerConnection } from '../hooks/useWebRTC'
import { Participant } from '../lib/supabase'
import { Mic, MicOff, Video, VideoOff, User } from 'lucide-react'

interface VideoGridProps {
  localVideoRef: React.RefObject<HTMLVideoElement>
  localParticipant: Participant
  peers: Map<string, PeerConnection>
  participants: Participant[]
  isVideoEnabled: boolean
  isAudioEnabled: boolean
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  localVideoRef,
  localParticipant,
  peers,
  participants,
  isVideoEnabled,
  isAudioEnabled
}) => {
  const getGridCols = (count: number) => {
    if (count <= 1) return 'grid-cols-1'
    if (count <= 2) return 'grid-cols-2'
    if (count <= 4) return 'grid-cols-2'
    if (count <= 6) return 'grid-cols-3'
    return 'grid-cols-4'
  }

  const allParticipants = [localParticipant, ...participants.filter(p => p.id !== localParticipant.id)]
  const gridCols = getGridCols(allParticipants.length)

  return (
    <div className={`grid ${gridCols} gap-4 h-full p-4`}>
      {/* Local video */}
      <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover ${!isVideoEnabled ? 'opacity-0' : ''}`}
        />
        
        {!isVideoEnabled && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center">
              <User size={32} className="text-white" />
            </div>
          </div>
        )}
        
        <div className="absolute bottom-4 left-4 flex gap-2">
          <div className={`p-2 rounded-full ${isAudioEnabled ? 'bg-green-600' : 'bg-red-600'}`}>
            {isAudioEnabled ? <Mic size={16} className="text-white" /> : <MicOff size={16} className="text-white" />}
          </div>
          <div className={`p-2 rounded-full ${isVideoEnabled ? 'bg-green-600' : 'bg-red-600'}`}>
            {isVideoEnabled ? <Video size={16} className="text-white" /> : <VideoOff size={16} className="text-white" />}
          </div>
        </div>
        
        <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 px-2 py-1 rounded text-white text-sm">
          {localParticipant.name} (You)
        </div>
      </div>

      {/* Remote videos */}
      {Array.from(peers.values()).map((peerConnection) => {
        const participant = participants.find(p => p.id === peerConnection.peerId)
        if (!participant) return null

        return (
          <RemoteVideo
            key={peerConnection.peerId}
            peerConnection={peerConnection}
            participant={participant}
          />
        )
      })}

      {/* Placeholder videos for participants without peer connections */}
      {participants
        .filter(p => p.id !== localParticipant.id && !peers.has(p.id))
        .map((participant) => (
          <PlaceholderVideo key={participant.id} participant={participant} />
        ))}
    </div>
  )
}

const RemoteVideo: React.FC<{
  peerConnection: PeerConnection
  participant: Participant
}> = ({ peerConnection, participant }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null)

  React.useEffect(() => {
    if (videoRef.current && peerConnection.stream) {
      videoRef.current.srcObject = peerConnection.stream
    }
  }, [peerConnection.stream])

  return (
    <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className={`w-full h-full object-cover ${!participant.is_video_on ? 'opacity-0' : ''}`}
      />
      
      {!participant.is_video_on && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
            <User size={32} className="text-white" />
          </div>
        </div>
      )}
      
      <div className="absolute bottom-4 left-4 flex gap-2">
        <div className={`p-2 rounded-full ${participant.is_audio_on ? 'bg-green-600' : 'bg-red-600'}`}>
          {participant.is_audio_on ? <Mic size={16} className="text-white" /> : <MicOff size={16} className="text-white" />}
        </div>
        <div className={`p-2 rounded-full ${participant.is_video_on ? 'bg-green-600' : 'bg-red-600'}`}>
          {participant.is_video_on ? <Video size={16} className="text-white" /> : <VideoOff size={16} className="text-white" />}
        </div>
      </div>
      
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 px-2 py-1 rounded text-white text-sm">
        {participant.name}
      </div>
      
      {participant.status === 'talking' && (
        <div className="absolute inset-0 border-4 border-green-500 rounded-lg pointer-events-none" />
      )}
    </div>
  )
}

const PlaceholderVideo: React.FC<{ participant: Participant }> = ({ participant }) => {
  return (
    <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video flex items-center justify-center">
      <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center">
        <User size={32} className="text-white" />
      </div>
      
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 px-2 py-1 rounded text-white text-sm">
        {participant.name}
      </div>
      
      <div className="absolute bottom-4 left-4 bg-yellow-600 px-2 py-1 rounded text-white text-xs">
        Connecting...
      </div>
    </div>
  )
}