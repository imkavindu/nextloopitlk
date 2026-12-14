import { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, MessageSquare, MinusCircle, Send, X } from 'lucide-react';

interface Message {
  role: 'user' | 'bot';
  text: string;
}

const MAX_INPUT_LENGTH = 1000;

export const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      text: "Hello — I'm the NextLoop IT assistant. How can I help you explore our software engineering, AI solutions, or product ecosystem?",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const handleSend = async () => {
    const trimmed = input.trim().slice(0, MAX_INPUT_LENGTH);
    if (!trimmed || isLoading) return;

    const nextMessages: Message[] = [...messages, { role: 'user', text: trimmed }];
    setInput('');
    setMessages(nextMessages);
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 18000);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages.slice(-16) }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (response.ok && data.reply) {
        setMessages((prev) => [...prev, { role: 'bot', text: data.reply! }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'bot',
            text:
              data.error ||
              'Our AI assistant is temporarily unavailable. You can reach our team directly at hello@nextloopit.com.',
          },
        ]);
      }
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: isAbort
            ? 'The request timed out. Please try again in a moment.'
            : 'Unable to reach the assistant right now. Please try again or email hello@nextloopit.com.',
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[90]">
      {isOpen && (
        <div
          className="surface-card w-[calc(100vw-2rem)] sm:w-[390px] h-[68vh] max-h-[520px] rounded-2xl overflow-hidden flex flex-col mb-3 shadow-2xl border border-[var(--border-strong)]"
          role="dialog"
          aria-label="NextLoop IT Assistant"
        >
          <div className="p-4 flex items-center justify-between bg-[var(--bg-elevated)] border-b border-[var(--border-strong)] text-[var(--text-primary)]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-[#078ce5] to-[#00b69b] rounded-xl flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-[var(--text-primary)] font-display font-semibold text-sm leading-tight">
                  NextLoop Assistant
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 bg-[#00b69b] rounded-full" />
                  <span className="text-[10px] text-[var(--text-muted)] uppercase font-semibold tracking-[0.16em]">
                    Online
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-1 rounded-lg"
              aria-label="Minimize chat"
            >
              <MinusCircle className="w-5 h-5" />
            </button>
          </div>

          <div
            ref={scrollRef}
            data-lenis-prevent
            className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide bg-[var(--bg-surface)]"
          >
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[84%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[var(--accent-primary)] text-white rounded-tr-sm'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-tl-sm border border-[var(--border-subtle)]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-[var(--bg-elevated)] px-3.5 py-2.5 rounded-2xl rounded-tl-sm border border-[var(--border-subtle)] flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-[var(--accent-primary)] animate-spin" />
                  <span className="text-xs text-[var(--text-muted)]">Thinking...</span>
                </div>
              </div>
            )}
          </div>

          <div className="p-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="relative">
              <input
                type="text"
                maxLength={MAX_INPUT_LENGTH}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder="Ask about our solutions or products..."
                aria-label="Chat message"
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl pl-3.5 pr-11 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 bg-[var(--accent-primary)] text-white rounded-lg flex items-center justify-center hover:opacity-90 transition-opacity disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close assistant' : 'Open assistant'}
        className={`relative w-13 h-13 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
          isOpen
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]'
            : 'btn-primary text-white hover:scale-105'
        }`}
      >
        {isOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
      </button>
    </div>
  );
};
