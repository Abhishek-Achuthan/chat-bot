import { useEffect, useState } from 'react';

type RecentItem = {
    id: string;
    label: string;
};

const Sidebar = () => {
    const API_URL = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:3111';
    const [recent, setRecent] = useState<RecentItem[]>([]);

    const loadRecent = async () => {
        let sid = '';
        try {
            sid = localStorage.getItem('chat_session_id') || '';
        } catch {
            sid = '';
        }

        if (!sid) {
            setRecent([]);
            return;
        }

        try {
            const response = await fetch(`${API_URL}/chat/history/${encodeURIComponent(sid)}?limit=50`);
            if (!response.ok) {
                setRecent([]);
                return;
            }
            const data = await response.json();
            const rawMessages = Array.isArray(data?.messages) ? data.messages : [];
            const recentPrompts = rawMessages
                .filter((m: any) => m && m.role === 'user')
                .map((m: any) => String(m.text ?? '').trim())
                .filter(Boolean)
                .slice(-8)
                .reverse();

            setRecent(
                recentPrompts.map((label: string, idx: number) => ({
                    id: `${sid}-${idx}-${label.slice(0, 12)}`,
                    label
                }))
            );
        } catch {
            setRecent([]);
        }
    };

    useEffect(() => {
        loadRecent();

        const onNewChat = () => {
            loadRecent();
        };

        window.addEventListener('chat:new', onNewChat as EventListener);
        window.addEventListener('chat:history_updated', onNewChat as EventListener);
        window.addEventListener('storage', onNewChat);

        return () => {
            window.removeEventListener('chat:new', onNewChat as EventListener);
            window.removeEventListener('chat:history_updated', onNewChat as EventListener);
            window.removeEventListener('storage', onNewChat);
        };
    }, [API_URL]);

    const handleNewChat = () => {
        try {
            localStorage.removeItem('chat_session_id');
        } catch {
            // ignore
        }
        window.dispatchEvent(new Event('chat:new'));
    };

    return (
        <aside className="fixed left-0 top-0 h-full w-64 bg-[#0B0B15] border-r border-white/5 flex flex-col z-40 hidden md:flex">
            {/* Header / Logo Area */}
            <div className="p-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-tr from-[#a855f7] to-[#ec4899] rounded-lg flex items-center justify-center">
                    <span className="font-bold text-white text-lg">C</span>
                </div>
                <span className="font-bold text-xl tracking-tight text-white">CodeHive</span>
            </div>

            {/* New Chat Button */}
            <div className="px-4 mb-6">
                <button onClick={handleNewChat} className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all flex items-center gap-3 text-sm font-medium text-gray-200 group">
                    <span className="p-1 rounded bg-[#a855f7]/20 text-[#a855f7] group-hover:text-white group-hover:bg-[#a855f7] transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                            <path fillRule="evenodd" d="M12 3.75a.75.75 0 01.75.75v6.75h6.75a.75.75 0 010 1.5h-6.75v6.75a.75.75 0 01-1.5 0v-6.75H4.5a.75.75 0 010-1.5h6.75V4.5a.75.75 0 01.75-.75z" clipRule="evenodd" />
                        </svg>
                    </span>
                    New Chat
                </button>
            </div>

            {/* Navigation / History */}
            <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
                <div className="text-xs font-semibold text-gray-500 mb-3 px-2">Recent Chats</div>

                {recent.length === 0 ? (
                    <div className="px-2 text-xs text-gray-500">No recent chats</div>
                ) : (
                    recent.map((item) => (
                        <button key={item.id} className="w-full text-left py-2 px-3 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white text-sm transition-colors truncate">
                            {item.label}
                        </button>
                    ))
                )}
            </div>

            {/* Footer / User Profile */}
            <div className="p-4 border-t border-white/5">
                <button className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-white/5 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 border border-white/10" />
                    <div className="flex-1 text-left">
                        <div className="text-sm font-medium text-white">User Name</div>
                        <div className="text-xs text-gray-500">Free Plan</div>
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-gray-500">
                        <path fillRule="evenodd" d="M4.5 12a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zm6 0a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zm6 0a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
