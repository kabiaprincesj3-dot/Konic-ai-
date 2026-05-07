import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, 
  ChevronDown, 
  LogOut, 
  MessageSquare, 
  ArrowUp,
  Loader2,
  X,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SUGGESTIONS = [
  "Who is Ibrahim Issa Kabia?",
  "Tell me about KONIC AI TECH LTD",
  "How can KONIC AI help my business?",
  "What is the future of AI in Africa?",
];

type ModelType = 'chatgpt' | 'gemini';
type PageType = 'chat' | 'about' | 'privacy' | 'terms' | 'developer' | 'contact';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  type: 'text' | 'image';
  image?: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  timestamp: number;
}

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<PageType>('chat');

  // Load conversations from local storage
  useEffect(() => {
    const saved = localStorage.getItem('konic_chats');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setConversations(parsed);
      } catch (e) {
        console.error('Failed to parse chats', e);
      }
    }
  }, []);

  // Save conversations whenever they change
  useEffect(() => {
    localStorage.setItem('konic_chats', JSON.stringify(conversations));
  }, [conversations]);

  const startNewChat = () => {
    setMessages([]);
    setCurrentConversationId(null);
    setIsSidebarOpen(false);
    setActivePage('chat');
  };

  const loadConversation = (conv: Conversation) => {
    setMessages(conv.messages);
    setCurrentConversationId(conv.id);
    setActivePage('chat');
    setIsSidebarOpen(false);
  };

  const deleteConversation = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = conversations.filter(c => c.id !== id);
    setConversations(updated);
    localStorage.setItem('konic_chats', JSON.stringify(updated));
    if (currentConversationId === id) {
      startNewChat();
    }
  };

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || prompt;
    if (!textToSend.trim() || isLoading) return;

    setPrompt('');
    const userMsg: Message = { 
      role: 'user', 
      content: textToSend, 
      type: 'text'
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      let assistantMsg: Message;
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: textToSend
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        let errorMsg = 'An unknown error occurred.';
        try {
          const errorData = JSON.parse(text);
          errorMsg = errorData.error || errorMsg;
        } catch (e) {
          errorMsg = `Server error ${res.status}: ${text.slice(0, 50)}...`;
        }
        assistantMsg = { role: 'assistant', content: `Error: ${errorMsg}`, type: 'text' };
      } else {
        const data = await res.json();
        if (data.reply) {
          assistantMsg = { role: 'assistant', content: data.reply, type: 'text' };
        } else if (data.error) {
          assistantMsg = { role: 'assistant', content: `Error: ${data.error}`, type: 'text' };
        } else {
          assistantMsg = { role: 'assistant', content: 'Sorry, I encountered an error.', type: 'text' };
        }
      }

      const finalMessages = [...updatedMessages, assistantMsg];
      setMessages(finalMessages);

      // Save/Update conversation
      let convId = currentConversationId;
      if (!convId) {
        convId = Date.now().toString();
        setCurrentConversationId(convId);
        const newConv: Conversation = {
          id: convId,
          title: textToSend.slice(0, 30) + (textToSend.length > 30 ? '...' : ''),
          messages: finalMessages,
          timestamp: Date.now()
        };
        setConversations(prev => [newConv, ...prev]);
      } else {
        setConversations(prev => prev.map(c => 
          c.id === convId ? { ...c, messages: finalMessages, timestamp: Date.now() } : c
        ));
      }
    } catch (err: any) {
      console.error('Fetch error:', err);
      setMessages(prev => [...prev, { role: 'assistant', content: `Connection error: ${err.message || 'The server is not responding. Please try again later.'}`, type: 'text' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-gray-900 border-x border-gray-100 max-w-3xl mx-auto shadow-sm">
      {/* Header */}
      <header className="flex items-center justify-between px-6 h-16 border-b border-gray-100 sticky top-0 bg-white/80 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="font-bold text-xl tracking-tight text-gray-800">KONIC AI</h1>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center pt-20 px-6 pb-24 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activePage === 'chat' ? (
            messages.length === 0 ? (
              <motion.div 
                key="landing"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-2xl text-center flex flex-col items-center gap-8"
              >
                <div className="text-center space-y-6">
                  <h2 className="text-2xl font-semibold text-gray-800 tracking-tight">What can I help you with?</h2>
                </div>

                {/* Suggestions */}
                <div className="flex flex-col gap-2 w-full max-h-[400px] overflow-hidden">
                  {SUGGESTIONS.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(s)}
                      className="w-full text-left px-5 py-3.5 border border-gray-100 rounded-full text-sm text-gray-600 hover:bg-gray-50 hover:border-gray-200 transition-all flex items-center justify-between group"
                    >
                      <span className="truncate">{s}</span>
                      <span className="opacity-0 group-hover:opacity-100 text-gray-400 transition-all transition-opacity">✨</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="w-full max-w-2xl space-y-6 pb-20">
                {messages.map((msg, i) => (
                  <div key={i} className={cn("flex flex-col", msg.role === 'user' ? "items-end" : "items-start")}>
                    <div className={cn(
                      "max-w-[90%] p-4 rounded-2xl",
                      msg.role === 'user' ? "bg-gray-100 text-gray-900" : "bg-transparent text-gray-900 border border-gray-50"
                    )}>
                      <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">{msg.content}</p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-center gap-3 text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span className="text-sm">Thinking...</span>
                  </div>
                )}
              </div>
            )
          ) : (
            <motion.div 
              key={activePage}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full max-w-2xl text-left space-y-8 pb-32"
            >
              {activePage === 'about' && (
                <>
                  <h2 className="text-3xl font-bold">About KONIC AI</h2>
                  <div className="prose prose-gray">
                    <p className="text-lg text-gray-600">KONIC AI TECH LTD is a leading technology company based in Sierra Leone, dedicated to revolutionizing the African tech landscape through cutting-edge Artificial Intelligence solutions.</p>
                    <p className="text-gray-600">Founded by Ibrahim Issa Kabia, our mission is to empower individuals and businesses with intelligent tools that enhance productivity, creativity, and decision-making.</p>
                    <div className="bg-gray-50 p-6 rounded-2xl mt-8">
                      <h4 className="font-bold mb-2">Our Vision</h4>
                      <p className="text-sm">To be the primary catalyst for digital transformation across Africa, making advanced AI accessible to everyone.</p>
                    </div>
                  </div>
                </>
              )}
              {activePage === 'privacy' && (
                <>
                  <h2 className="text-3xl font-bold">Privacy Policy</h2>
                  <div className="space-y-4 text-gray-600">
                    <p>At KONIC AI, we prioritize your privacy. This application is designed with a "Privacy First" approach.</p>
                    <h4 className="font-bold text-black pt-4">Data Collection</h4>
                    <p>We do not store your personal information on our servers. All chat histories and images generated are stored locally in your browser's memory (LocalStorage).</p>
                    <h4 className="font-bold text-black pt-4">Third Party APIs</h4>
                    <p>When you interact with the AI, your prompts are sent to our secure backend which proxies them to the ADVANCE API. None of your local data is shared unless explicitly submitted as a prompt.</p>
                  </div>
                </>
              )}
              {activePage === 'terms' && (
                <>
                  <h2 className="text-3xl font-bold">Terms & Conditions</h2>
                  <div className="space-y-4 text-gray-600">
                    <p>By using KONIC AI, you agree to the following terms:</p>
                    <ul className="list-disc pl-5 space-y-2">
                      <li>You will use the platform for lawful purposes only.</li>
                      <li>You acknowledge that AI responses can sometimes be inaccurate.</li>
                      <li>KONIC AI TECH LTD is not liable for outcomes based on AI-generated suggestions.</li>
                      <li>Reverse engineering of the platform is strictly prohibited.</li>
                    </ul>
                  </div>
                </>
              )}
              {activePage === 'developer' && (
                <>
                  <h2 className="text-3xl font-bold">Developer Info</h2>
                  <div className="bg-gray-50 p-8 rounded-3xl space-y-6">
                    <div className="flex items-center gap-6">
                      <div className="w-20 h-20 rounded-2xl bg-black flex items-center justify-center text-white text-3xl font-bold">
                        IK
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">Ibrahim Issa Kabia</h3>
                        <p className="text-gray-500">CEO & Founder, KONIC AI TECH LTD</p>
                      </div>
                    </div>
                    <p className="text-gray-600 leading-relaxed italic">
                      "My passion is bridging the gap between advanced technology and everyday utility in Africa. KONIC AI is the first step towards a smarter, more connected continent."
                    </p>
                  </div>
                </>
              )}
              {activePage === 'contact' && (
                <>
                  <h2 className="text-3xl font-bold">Contact Us</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-6 border border-gray-100 rounded-2xl hover:border-black transition-colors">
                      <h4 className="font-bold mb-1">Email</h4>
                      <p className="text-sm text-gray-500">kabiaprincesj3@gmail.com</p>
                    </div>
                    <div className="p-6 border border-gray-100 rounded-2xl hover:border-black transition-colors">
                      <h4 className="font-bold mb-1">Location</h4>
                      <p className="text-sm text-gray-500">Freetown, Sierra Leone</p>
                    </div>
                    <div className="p-6 border border-gray-100 rounded-2xl hover:border-black transition-colors">
                      <h4 className="font-bold mb-1">WhatsApp</h4>
                      <p className="text-sm text-gray-500">+232 78922515</p>
                    </div>
                  </div>
                </>
              )}
              <button 
                onClick={() => setActivePage('chat')}
                className="mt-12 text-sm font-bold underline underline-offset-4"
              >
                ← Back to Chat
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Input Bar */}
      {activePage === 'chat' && (
        <div className={cn(
          "fixed bottom-0 left-0 right-0 bg-white p-4 max-w-3xl mx-auto border-x border-gray-100",
          messages.length > 0 ? "border-t border-gray-100" : ""
        )}>
          <div className="max-w-2xl mx-auto space-y-2">
            <div className="relative group">
              <div className="absolute inset-0 bg-gray-100 rounded-[28px] opacity-0 group-focus-within:opacity-100 transition-opacity -m-1" />
              <div className="relative flex items-end gap-2 bg-gray-50 border-2 border-gray-100 rounded-[24px] p-4 focus-within:border-gray-200 focus-within:bg-white transition-all shadow-sm">
                <textarea
                  rows={1}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Ask KONIC AI anything..."
                  className="flex-1 bg-transparent border-none outline-none resize-none py-2 px-1 text-gray-800 placeholder-gray-400 min-h-[44px] max-h-[120px] overflow-y-auto"
                />
                <button 
                  disabled={!prompt.trim() || isLoading}
                  onClick={() => handleSend()}
                  className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-full transition-all shrink-0",
                    prompt.trim() ? "bg-gray-900 hover:bg-black text-white" : "bg-gray-100 text-gray-400"
                  )}
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowUp className="w-6 h-6 stroke-[2.5]" />}
                </button>
              </div>
            </div>
          </div>
          <p className="py-4 text-center text-[10px] text-gray-400 uppercase tracking-[0.2em] font-medium leading-none">
            Powered by Ibrahim Issa Kabia • KONIC AI TECH LTD
          </p>
        </div>
      )}

      {/* Sidebar / Profile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-white z-50 p-6 flex flex-col shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <span className="text-xl font-bold">KONIC AI</span>
                <button onClick={() => setIsSidebarOpen(false)}><X className="w-6 h-6" /></button>
              </div>
              
              <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
                <div className="p-4 bg-gray-50 rounded-2xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center text-white font-bold">
                    K
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-semibold truncate">KONIC User</p>
                    <p className="text-xs text-gray-500">Local Browser Session</p>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                  <div>
                    <button 
                      onClick={startNewChat}
                      className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 rounded-xl transition-colors text-sm font-medium border border-gray-100"
                    >
                      <span className="text-lg">+</span>
                      <span>New Chat</span>
                    </button>
                  </div>

                  {conversations.length > 0 && (
                    <div>
                      <h3 className="px-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">History</h3>
                      <div className="space-y-1">
                        {conversations.map((conv) => (
                          <div
                            key={conv.id}
                            onClick={() => loadConversation(conv)}
                            className={cn(
                              "group w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer text-sm",
                              currentConversationId === conv.id ? "bg-gray-50 border-l-2 border-black" : ""
                            )}
                          >
                            <MessageSquare className="w-4 h-4 shrink-0 text-gray-400" />
                            <span className="flex-1 truncate text-gray-700">{conv.title}</span>
                            <button 
                              onClick={(e) => deleteConversation(e, conv.id)}
                              className="md:opacity-0 md:group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 transition-all rounded-lg hover:bg-red-50"
                              title="Delete Chat"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-gray-100">
                    <h3 className="px-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Information</h3>
                    {[
                      { id: 'about', label: 'About Us' },
                      { id: 'privacy', label: 'Privacy Policy' },
                      { id: 'terms', label: 'Terms & Conditions' },
                      { id: 'developer', label: 'Developer Info' },
                      { id: 'contact', label: 'Contact Us' },
                    ].map((item) => (
                      <button 
                        key={item.id}
                        onClick={() => {
                          setActivePage(item.id as PageType);
                          setIsSidebarOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center gap-3 p-3 hover:bg-gray-100 rounded-xl transition-colors text-sm font-medium",
                          activePage === item.id ? "bg-gray-100" : ""
                        )}
                      >
                        <span className="w-1 h-1 bg-gray-400 rounded-full" />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <p className="text-[10px] text-gray-400 text-center uppercase tracking-wider">
                  Chats are saved locally in your browser
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
