import { useState, useRef, useEffect, useCallback } from 'react';
import ChatInput from './ChatInput';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ErrorBoundary from './ErrorBoundary';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

const ChatInterface = () => {
    const API_URL = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:3111';
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string>(() => {
        try {
            return localStorage.getItem('chat_session_id') || '';
        } catch {
            return '';
        }
    });
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    useEffect(() => {
        const onNewChat = () => {
            setSessionId('');
            setMessages([]);
            try {
                localStorage.removeItem('chat_session_id');
            } catch {
                // ignore
            }
        };

        window.addEventListener('chat:new', onNewChat as EventListener);
        return () => {
            window.removeEventListener('chat:new', onNewChat as EventListener);
        };
    }, []);

    useEffect(() => {
        const loadHistory = async () => {
            if (!sessionId) return;
            if (messages.length > 0) return;

            try {
                const response = await fetch(`${API_URL}/chat/history/${encodeURIComponent(sessionId)}`);
                if (!response.ok) return;
                const data = await response.json();
                const rawMessages = Array.isArray(data?.messages) ? data.messages : [];

                const normalized: Message[] = rawMessages
                    .filter((m: any) => m && (m.role === 'user' || m.role === 'assistant'))
                    .map((m: any) => ({ role: m.role, content: String(m.text ?? '') }));

                setMessages(normalized);
            } catch {
                return;
            }
        };

        loadHistory();
    }, [API_URL, sessionId, messages.length]);

    const handleSendMessage = useCallback(async (prompt: string) => {
        if (!prompt.trim()) return;

        const userMessage: Message = { role: 'user', content: prompt };
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        let timeoutId: ReturnType<typeof setTimeout> | undefined;
        try {
            const controller = new AbortController();
            timeoutId = setTimeout(() => controller.abort(), 30000);

            const response = await fetch(`${API_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt,
                    sessionId: sessionId || undefined
                }),
                signal: controller.signal,
            });

            const contentType = response.headers.get('content-type') || '';
            const rawBody = await response.text();
            let data: any = rawBody;

            if (contentType.includes('application/json')) {
                try {
                    data = rawBody ? JSON.parse(rawBody) : {};
                } catch {
                    data = { message: rawBody };
                }
            }

            if (!response.ok) {
                const serverMessage =
                    data && typeof data === 'object'
                        ? (data.message || data.error)
                        : undefined;
                throw new Error(serverMessage || `HTTP error! status: ${response.status}`);
            }

            let content = "I received your message.";
            if (typeof data === 'string') content = data;
            else if (data.response) content = data.response;
            else if (data.message) content = data.message;
            else content = JSON.stringify(data, null, 2);

            if (data && typeof data === 'object' && typeof data.sessionId === 'string' && data.sessionId.trim()) {
                const nextSessionId = data.sessionId.trim();
                setSessionId(nextSessionId);
                try {
                    localStorage.setItem('chat_session_id', nextSessionId);
                } catch {
                    // ignore
                }
            }

            const assistantMessage: Message = { role: 'assistant', content };
            setMessages(prev => [...prev, assistantMessage]);

            window.dispatchEvent(new Event('chat:history_updated'));

        } catch (error) {
            console.error('Error fetching response:', error);
            const message = error instanceof Error
                ? error.message
                : "Sorry, I encountered an error connecting to the server.";
            setMessages(prev => [...prev, { role: 'assistant', content: message }]);
        } finally {
            if (timeoutId) clearTimeout(timeoutId);
            setIsLoading(false);
        }
    }, [API_URL, sessionId]);

    return (
        <div className="flex flex-col h-full w-full">

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto py-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                {messages.length === 0 ? (
                    <div className="max-w-5xl mx-auto px-4 md:px-8 w-full h-full flex flex-col items-center justify-center text-center space-y-6">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#a855f7] to-[#ec4899] flex items-center justify-center shadow-lg shadow-purple-500/20">
                            <span className="text-3xl font-bold text-white">C</span>
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-3xl md:text-4xl font-bold text-white">
                                How can I help you today?
                            </h1>
                            <p className="text-gray-400 max-w-md mx-auto">
                                Ask me anything about code, architecture, or design patterns.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-5xl mx-auto px-4 md:px-8 w-full space-y-6">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>

                                {msg.role === 'assistant' && (
                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#a855f7] to-[#ec4899] flex-shrink-0 flex items-center justify-center mt-1">
                                        <span className="text-white text-xs font-bold">AI</span>
                                    </div>
                                )}

                                <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 shadow-sm overflow-hidden ${msg.role === 'user'
                                        ? 'bg-[#1e1e2e] text-white border border-white/5'
                                        : 'bg-[#13131f] text-gray-100 border border-white/5'
                                    }`}>
                                    {msg.role === 'user' ? (
                                        <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{msg.content}</p>
                                    ) : (
                                        <ErrorBoundary fallback={<div className="text-red-400 text-sm">Failed to render content.</div>}>
                                            <div className="markdown-body text-[15px] leading-relaxed space-y-4">
                                                <ReactMarkdown
                                                    remarkPlugins={[remarkGfm]}
                                                    components={{
                                                        code({ node, inline, className, children, ...props }: any) {
                                                            const match = /language-(\w+)/.exec(className || '')
                                                            return !inline && match ? (
                                                                <div className="rounded-md overflow-hidden my-2 border border-white/10">
                                                                    <div className="flex items-center justify-between px-4 py-2 bg-[#1e1e2e] border-b border-white/5">
                                                                        <span className="text-xs text-gray-400 font-mono">{match[1]}</span>
                                                                        <button
                                                                            className="text-xs text-gray-500 hover:text-white transition-colors cursor-pointer"
                                                                            onClick={() => navigator.clipboard.writeText(String(children).replace(/\n$/, ''))}
                                                                        >
                                                                            Copy
                                                                        </button>
                                                                    </div>
                                                                    <SyntaxHighlighter
                                                                        {...props}
                                                                        style={vscDarkPlus}
                                                                        language={match[1]}
                                                                        PreTag="div"
                                                                        customStyle={{ margin: 0, borderRadius: 0, background: '#0B0B15', padding: '1rem' }}
                                                                    >
                                                                        {String(children).replace(/\n$/, '')}
                                                                    </SyntaxHighlighter>
                                                                </div>
                                                            ) : (
                                                                <code {...props} className={`${className} bg-white/10 rounded px-1 py-0.5 text-sm font-mono`}>
                                                                    {children}
                                                                </code>
                                                            )
                                                        }
                                                    }}
                                                >
                                                    {String(msg.content ?? '')}
                                                </ReactMarkdown>
                                            </div>
                                        </ErrorBoundary>
                                    )}
                                </div>

                                {msg.role === 'user' && (
                                    <div className="w-8 h-8 rounded-lg bg-white/10 flex-shrink-0 flex items-center justify-center mt-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-gray-400">
                                            <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex gap-4">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#a855f7] to-[#ec4899] flex-shrink-0 flex items-center justify-center mt-1 animate-pulse">
                                    <span className="text-white text-xs font-bold">AI</span>
                                </div>
                                <div className="max-w-[75%] rounded-2xl p-4 bg-transparent text-gray-400">
                                    <div className="flex gap-1">
                                        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="py-4">
                <div className="max-w-5xl mx-auto px-4 md:px-8 w-full">
                    <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
                </div>
            </div>
        </div>
    );
};

export default ChatInterface;
