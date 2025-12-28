import Sidebar from './components/Sidebar'
import ChatInterface from './components/ChatInterface'

export const App = () => {
  return (
    <div className="flex h-screen bg-[#0B0B15] text-white font-sans selection:bg-[#a855f7]/30 overflow-hidden">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1c1c2e] via-[#0B0B15] to-[#0B0B15] -z-10" />

      <Sidebar />

      <main className="flex-1 flex flex-col md:pl-64 h-full relative">
        <ChatInterface />
      </main>
    </div>
  )
}
