import { NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import FuelLog from './pages/FuelLog'
import Checklist from './pages/Checklist'
import DriveLog from './pages/DriveLog'

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Aim-999 CarApp</h1>
        <div className="subtitle">GR Yaris • 999</div>
      </header>

      <main className="app-content">
        <Routes>
          <Route path="/" element={<FuelLog />} />
          <Route path="/checklist" element={<Checklist />} />
          <Route path="/drive" element={<DriveLog />} />
        </Routes>
      </main>

      <nav className="bottom-nav">
        <NavLink to="/" end>
          <span className="nav-icon">⛽</span>
          燃費
        </NavLink>
        <NavLink to="/checklist">
          <span className="nav-icon">✅</span>
          チェック
        </NavLink>
        <NavLink to="/drive">
          <span className="nav-icon">📍</span>
          ドライブ
        </NavLink>
      </nav>
    </div>
  )
}
