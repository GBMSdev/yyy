import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { MeetingRoom } from './pages/MeetingRoom'

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/meet/:code" element={<MeetingRoom />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App