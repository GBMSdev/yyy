/*
  # Create PulseMeet Database Schema

  1. New Tables
    - `meetings` - Store meeting information
    - `participants` - Track meeting participants
    - `chat_messages` - Store chat messages
    - `shared_files` - Track shared files
    - `meeting_logs` - Log meeting events
    - `webrtc_signals` - Handle WebRTC signaling

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated and anonymous users
    - Secure file sharing and chat

  3. Storage
    - Create bucket for meeting files
    - Set up file upload policies
*/

-- Create meetings table
CREATE TABLE IF NOT EXISTS meetings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id uuid,
  title text NOT NULL DEFAULT 'Quick Meeting',
  meeting_code text UNIQUE NOT NULL,
  access_level text NOT NULL DEFAULT 'public' CHECK (access_level IN ('public', 'private', 'password')),
  password text,
  max_participants integer DEFAULT 30,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '24 hours')
);

-- Create participants table
CREATE TABLE IF NOT EXISTS participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid REFERENCES meetings(id) ON DELETE CASCADE,
  user_id uuid,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'participant' CHECK (role IN ('host', 'participant', 'guest')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'talking', 'idle', 'left')),
  joined_at timestamptz DEFAULT now(),
  left_at timestamptz,
  is_video_on boolean DEFAULT true,
  is_audio_on boolean DEFAULT true,
  peer_id text
);

-- Create chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid REFERENCES meetings(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES participants(id) ON DELETE CASCADE,
  message text NOT NULL,
  message_type text NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'file', 'system')),
  is_private boolean DEFAULT false,
  recipient_id uuid REFERENCES participants(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create shared files table
CREATE TABLE IF NOT EXISTS shared_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid REFERENCES meetings(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES participants(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_url text NOT NULL,
  file_type text NOT NULL,
  file_size bigint NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create meeting logs table
CREATE TABLE IF NOT EXISTS meeting_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid REFERENCES meetings(id) ON DELETE CASCADE,
  participant_id uuid REFERENCES participants(id) ON DELETE CASCADE,
  action_type text NOT NULL CHECK (action_type IN ('join', 'leave', 'mute', 'unmute', 'video_on', 'video_off', 'screen_share')),
  details jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create WebRTC signaling table
CREATE TABLE IF NOT EXISTS webrtc_signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid REFERENCES meetings(id) ON DELETE CASCADE,
  from_participant_id uuid REFERENCES participants(id) ON DELETE CASCADE,
  to_participant_id uuid REFERENCES participants(id) ON DELETE CASCADE,
  signal_type text NOT NULL CHECK (signal_type IN ('offer', 'answer', 'ice-candidate')),
  signal_data jsonb NOT NULL,
  processed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE meeting_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE webrtc_signals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for meetings
CREATE POLICY "Anyone can read active meetings"
  ON meetings FOR SELECT
  USING (is_active = true);

CREATE POLICY "Anyone can create meetings"
  ON meetings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Host can update their meetings"
  ON meetings FOR UPDATE
  USING (host_id = auth.uid() OR host_id IS NULL);

-- RLS Policies for participants
CREATE POLICY "Anyone can read participants"
  ON participants FOR SELECT
  USING (true);

CREATE POLICY "Anyone can join as participant"
  ON participants FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Participants can update their own data"
  ON participants FOR UPDATE
  USING (user_id = auth.uid() OR user_id IS NULL);

-- RLS Policies for chat messages
CREATE POLICY "Meeting participants can read chat"
  ON chat_messages FOR SELECT
  USING (
    meeting_id IN (
      SELECT meeting_id FROM participants 
      WHERE user_id = auth.uid() OR user_id IS NULL
    )
  );

CREATE POLICY "Meeting participants can send chat"
  ON chat_messages FOR INSERT
  WITH CHECK (
    meeting_id IN (
      SELECT meeting_id FROM participants 
      WHERE user_id = auth.uid() OR user_id IS NULL
    )
  );

-- RLS Policies for shared files
CREATE POLICY "Meeting participants can read files"
  ON shared_files FOR SELECT
  USING (
    meeting_id IN (
      SELECT meeting_id FROM participants 
      WHERE user_id = auth.uid() OR user_id IS NULL
    )
  );

CREATE POLICY "Meeting participants can share files"
  ON shared_files FOR INSERT
  WITH CHECK (
    meeting_id IN (
      SELECT meeting_id FROM participants 
      WHERE user_id = auth.uid() OR user_id IS NULL
    )
  );

-- RLS Policies for meeting logs
CREATE POLICY "Meeting participants can read logs"
  ON meeting_logs FOR SELECT
  USING (
    meeting_id IN (
      SELECT meeting_id FROM participants 
      WHERE user_id = auth.uid() OR user_id IS NULL
    )
  );

CREATE POLICY "Anyone can create logs"
  ON meeting_logs FOR INSERT
  WITH CHECK (true);

-- RLS Policies for WebRTC signals
CREATE POLICY "Participants can read their signals"
  ON webrtc_signals FOR SELECT
  USING (
    to_participant_id IN (
      SELECT id FROM participants 
      WHERE user_id = auth.uid() OR user_id IS NULL
    )
  );

CREATE POLICY "Participants can send signals"
  ON webrtc_signals FOR INSERT
  WITH CHECK (
    from_participant_id IN (
      SELECT id FROM participants 
      WHERE user_id = auth.uid() OR user_id IS NULL
    )
  );

CREATE POLICY "Participants can update signal status"
  ON webrtc_signals FOR UPDATE
  USING (
    to_participant_id IN (
      SELECT id FROM participants 
      WHERE user_id = auth.uid() OR user_id IS NULL
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_meetings_code ON meetings(meeting_code);
CREATE INDEX IF NOT EXISTS idx_meetings_active ON meetings(is_active);
CREATE INDEX IF NOT EXISTS idx_participants_meeting ON participants(meeting_id);
CREATE INDEX IF NOT EXISTS idx_participants_status ON participants(status);
CREATE INDEX IF NOT EXISTS idx_chat_meeting ON chat_messages(meeting_id);
CREATE INDEX IF NOT EXISTS idx_signals_meeting ON webrtc_signals(meeting_id);
CREATE INDEX IF NOT EXISTS idx_signals_to_participant ON webrtc_signals(to_participant_id);
CREATE INDEX IF NOT EXISTS idx_signals_processed ON webrtc_signals(processed);

-- Create storage bucket for meeting files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('meeting-files', 'meeting-files', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Anyone can upload meeting files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'meeting-files');

CREATE POLICY "Anyone can read meeting files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'meeting-files');

CREATE POLICY "Anyone can delete meeting files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'meeting-files');