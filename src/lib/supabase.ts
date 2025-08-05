import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Meeting = {
  id: string
  host_id: string
  title: string
  meeting_code: string
  access_level: 'public' | 'private' | 'password'
  password?: string
  max_participants: number
  is_active: boolean
  created_at: string
  expires_at: string
}

export type Participant = {
  id: string
  meeting_id: string
  user_id?: string
  name: string
  role: 'host' | 'participant' | 'guest'
  status: 'active' | 'talking' | 'idle' | 'left'
  joined_at: string
  left_at?: string
  is_video_on: boolean
  is_audio_on: boolean
}

export type ChatMessage = {
  id: string
  meeting_id: string
  sender_id: string
  message: string
  message_type: 'text' | 'file' | 'system'
  is_private: boolean
  recipient_id?: string
  created_at: string
  sender?: Participant
}

export type SharedFile = {
  id: string
  meeting_id: string
  sender_id: string
  file_name: string
  file_url: string
  file_type: string
  file_size: number
  created_at: string
  sender?: Participant
}