import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import { AgentDetailPage } from './pages/AgentDetailPage'
import { AgentStartPage } from './pages/AgentStartPage'
import { HomePage } from './pages/HomePage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/agents/:slug" element={<AgentDetailPage />} />
      <Route path="/agents/:slug/start" element={<AgentStartPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
