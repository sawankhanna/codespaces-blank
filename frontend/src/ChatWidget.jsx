import { useEffect, useRef, useState } from 'react';

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi — I\'m your assistant. Ask me anything about this app.' }
  ]);
  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const messagesRef = useRef(null);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;
    const userMsg = { from: 'user', text };
    setMessages((m) => [...m, userMsg]);
    setInput('');

    // Try calling a backend chat endpoint; fall back to a canned response.
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });

      if (res.ok) {
        const data = await res.json();
        const botText = data?.reply || JSON.stringify(data);
        setMessages((m) => [...m, { from: 'bot', text: botText }]);
        return;
      }
    } catch (e) {
      // ignore and fallback
    }

    // Fallback reply
    setMessages((m) => [...m, { from: 'bot', text: `Received: "${text}" — (demo reply).` }]);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="flex flex-col items-end">
        {open && (
          <div className="mb-3 w-80 max-h-[60vh] rounded-2xl border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between rounded-t-2xl border-b border-slate-100 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">Assistant</p>
                <p className="text-xs text-slate-500">Chat with your AI agent</p>
              </div>
              <button
                aria-label="Close chat"
                onClick={() => setOpen(false)}
                className="ml-2 rounded-full bg-slate-100 px-2 py-1 text-sm hover:bg-slate-200">
                ✕
              </button>
            </div>

            <div ref={messagesRef} className="h-64 overflow-y-auto p-3">
              {messages.map((m, i) => (
                <div key={i} className={`mb-3 flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`${m.from === 'user' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-800'} max-w-[80%] rounded-xl px-3 py-2 text-sm`}>{m.text}</div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 px-3 py-2">
              <div className="flex gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  rows={2}
                  placeholder="Type a message..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-200" />
                <button onClick={sendMessage} className="ml-1 rounded-xl bg-sky-600 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-700">Send</button>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => setOpen((s) => !s)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-600 text-white shadow-lg hover:bg-sky-700">
          💬
        </button>
      </div>
    </div>
  );
}
