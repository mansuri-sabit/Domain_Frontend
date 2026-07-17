import { useState } from 'react'
import GenieButton from './components/GenieButton'
import GenieModal from './components/GenieModal'
import SearchSection from './components/SearchSection'
import './App.css'

function App() {
  const [genieOpen, setGenieOpen] = useState(false)

  return (
    <div className="app">
      <header className="app-header">
        <h1>DomainFinder</h1>
        <GenieButton onClick={() => setGenieOpen(true)} />
      </header>

      <main>
        <SearchSection />
      </main>

      {genieOpen && <GenieModal onClose={() => setGenieOpen(false)} />}
    </div>
  )
}

export default App
