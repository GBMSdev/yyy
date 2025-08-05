# PulseMeet - High-Performance Video Conferencing

A modern, real-time video conferencing application built with React, TypeScript, WebRTC, and Supabase.

## Features

- **Ultra-Low Latency**: Real-time video calls with WebRTC
- **Scalable**: Support for up to 30 participants
- **Real-time Chat**: Instant messaging during meetings
- **Screen Sharing**: Share your screen with participants
- **File Sharing**: Upload and share files during meetings
- **Responsive Design**: Works on all devices
- **Enterprise Security**: End-to-end encryption with Supabase

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Realtime, Storage)
- **WebRTC**: Native browser APIs for peer-to-peer communication
- **State Management**: React Hooks
- **Routing**: React Router
- **Icons**: Lucide React
- **Animations**: Framer Motion

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd pulsemeet
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Update `.env` with your Supabase credentials:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. Set up the database:
   - Go to your Supabase dashboard
   - Run the SQL migration in `supabase/migrations/create_meetings_schema.sql`

6. Start the development server:
```bash
npm run dev
```

## Database Setup

The application requires several tables in your Supabase database:

- `meetings` - Store meeting information
- `participants` - Track meeting participants  
- `chat_messages` - Store chat messages
- `shared_files` - Track shared files
- `meeting_logs` - Log meeting events
- `webrtc_signals` - Handle WebRTC signaling

Run the migration file to set up all required tables and policies.

## Architecture

### WebRTC Implementation

The app uses native WebRTC APIs for peer-to-peer communication:

- **Signaling**: Handled through Supabase realtime subscriptions
- **STUN Servers**: Google's public STUN servers for NAT traversal
- **Media Streams**: Camera, microphone, and screen sharing
- **Data Channels**: For additional real-time communication

### Real-time Features

- **Participant Updates**: Live participant status updates
- **Chat Messages**: Instant message delivery
- **Connection States**: Real-time connection monitoring
- **File Sharing**: Live file upload notifications

### Security

- **Row Level Security (RLS)**: Supabase policies protect data
- **Meeting Codes**: Unique 10-character meeting identifiers
- **Password Protection**: Optional meeting passwords
- **File Upload Security**: Secure file storage with Supabase Storage

## Usage

### Creating a Meeting

1. Click "Start New Meeting" on the homepage
2. Share the meeting code with participants
3. Participants can join using the meeting code

### Joining a Meeting

1. Enter a meeting code on the homepage
2. Click "Join" or navigate to `/meet/{code}`
3. Enter your name and optional password
4. Grant camera/microphone permissions

### During a Meeting

- **Video/Audio Controls**: Toggle camera and microphone
- **Screen Sharing**: Share your screen with participants
- **Chat**: Send messages to all participants
- **Participants Panel**: View and manage participants
- **File Sharing**: Upload and share files

## Performance Optimizations

- **Adaptive Video Quality**: Automatically adjusts based on connection
- **Connection Monitoring**: Real-time connection state tracking
- **Efficient Re-renders**: Optimized React hooks and state management
- **Lazy Loading**: Components loaded on demand
- **Debounced Updates**: Reduced database calls

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support, email support@pulsemeet.com or create an issue on GitHub.

---

Built with ❤️ by Aftab Alam | @aftabxsty