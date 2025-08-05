import { useEffect, useRef, useState } from 'react'
import SimplePeer from 'simple-peer'

export interface PeerConnection {
  peerId: string
  peer: SimplePeer.Instance
  stream?: MediaStream
}

export function useWebRTC(meetingId: string, userId: string) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [peers, setPeers] = useState<Map<string, PeerConnection>>(new Map())
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const peersRef = useRef<Map<string, PeerConnection>>(new Map())

  // Initialize local media stream
  useEffect(() => {
    const initializeMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
          audio: true
        })
        
        setLocalStream(stream)
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream
        }
      } catch (error) {
        console.error('Error accessing media devices:', error)
      }
    }

    initializeMedia()

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  // Toggle video
  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setIsVideoEnabled(videoTrack.enabled)
      }
    }
  }

  // Toggle audio
  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsAudioEnabled(audioTrack.enabled)
      }
    }
  }

  // Start screen sharing
  const startScreenShare = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      })
      
      setIsScreenSharing(true)
      
      // Replace video track in all peer connections
      peersRef.current.forEach(({ peer }) => {
        const videoTrack = screenStream.getVideoTracks()[0]
        if (videoTrack) {
          peer.replaceTrack(
            localStream?.getVideoTracks()[0]!,
            videoTrack,
            localStream!
          )
        }
      })

      // Update local video
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = screenStream
      }

      screenStream.getVideoTracks()[0].onended = () => {
        stopScreenShare()
      }
    } catch (error) {
      console.error('Error starting screen share:', error)
    }
  }

  // Stop screen sharing
  const stopScreenShare = async () => {
    if (localStream) {
      setIsScreenSharing(false)
      
      // Restore camera stream
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true
      })
      
      // Replace screen track with camera track
      peersRef.current.forEach(({ peer }) => {
        const videoTrack = newStream.getVideoTracks()[0]
        if (videoTrack) {
          peer.replaceTrack(
            localStream.getVideoTracks()[0],
            videoTrack,
            newStream
          )
        }
      })

      setLocalStream(newStream)
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = newStream
      }
    }
  }

  // Create peer connection
  const createPeer = (targetUserId: string, initiator: boolean) => {
    const peer = new SimplePeer({
      initiator,
      trickle: false,
      stream: localStream || undefined
    })

    const peerConnection: PeerConnection = {
      peerId: targetUserId,
      peer
    }

    peer.on('signal', (signal) => {
      // Send signal to target user via WebSocket/Supabase
      console.log('Signaling data:', signal)
    })

    peer.on('stream', (stream) => {
      peerConnection.stream = stream
      setPeers(prev => new Map(prev).set(targetUserId, peerConnection))
    })

    peer.on('error', (error) => {
      console.error('Peer connection error:', error)
    })

    peersRef.current.set(targetUserId, peerConnection)
    setPeers(prev => new Map(prev).set(targetUserId, peerConnection))

    return peer
  }

  // Remove peer connection
  const removePeer = (userId: string) => {
    const peerConnection = peersRef.current.get(userId)
    if (peerConnection) {
      peerConnection.peer.destroy()
      peersRef.current.delete(userId)
      setPeers(prev => {
        const newPeers = new Map(prev)
        newPeers.delete(userId)
        return newPeers
      })
    }
  }

  return {
    localStream,
    localVideoRef,
    peers,
    isVideoEnabled,
    isAudioEnabled,
    isScreenSharing,
    toggleVideo,
    toggleAudio,
    startScreenShare,
    stopScreenShare,
    createPeer,
    removePeer
  }
}