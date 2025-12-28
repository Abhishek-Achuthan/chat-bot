import { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
    onSendMessage: (message: string) => void;
    isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
    const [input, setInput] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim() || isLoading) return;
        onSendMessage(input);
        setInput('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'; // Reset height
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [input]);


    return (
        <div className="w-full relative">
            <div className="relative rounded-xl border border-white/10 bg-[#13131f] focus-within:ring-1 focus-within:ring-[#a855f7]/50 focus-within:border-[#a855f7]/50 transition-all shadow-lg">
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask a question..."
                    rows={1}
                    className="w-full max-h-[200px] bg-transparent text-white p-4 pr-12 resize-none focus:outline-none placeholder:text-gray-500 text-[15px] leading-relaxed scrollbar-thin scrollbar-thumb-gray-700"
                    disabled={isLoading}
                />
                <div className="absolute bottom-2 right-2">
                    <button
                        onClick={() => handleSubmit()}
                        disabled={!input.trim() || isLoading}
                        className={`p-2 rounded-lg transition-all duration-200 ${input.trim()
                            ? 'bg-[#a855f7] text-white hover:bg-[#9333ea] shadow-md shadow-purple-500/20'
                            : 'bg-white/5 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                        </svg>
                    </button>
                </div>
            </div>
            <div className="mt-2 text-center text-[10px] text-gray-500">
                AI-generated content may be incorrect.
            </div>
        </div>
    );
};

export default ChatInput;
