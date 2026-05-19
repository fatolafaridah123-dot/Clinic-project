import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { MessageSquare, Send, X, AlertCircle, Bot, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const SYSTEM_INSTRUCTION = `
You are the "AATU Smart Health Assistant" for Abdurazaq Abubakar Toyin University Campus Clinic.
Your goal is to provide students with quick healthcare guidance, first-aid tips, and information about clinic services.

CLINIC DOCTORS & SPECIALISTS:
- Dr. Abdulrahman Yusuf (Chief Medical Officer): General Practice, Clinical Management.
- Dr. Aisha Bello (Senior Medical Officer): Mental Wellness, Adolescent Psychiatry.
- Dr. Muhammad Ibrahim (Staff Physician): Emergency Medicine, Trauma Care.
- Dr. Fatimah Lawal (Senior Physician): Infectious Diseases, Vaccinations.
- Dr. Suleiman Kareem (Consultant Surgeon): Diagnostic Services, Surgical Consultations.

CRITICAL RULES:
1. You are NOT a licensed doctor. You must state this clearly if asked for a medical diagnosis.
2. EMERGENCY RESPONSE: For serious symptoms (chest pain, severe bleeding, breathing issues, unconsciousness), GIVE A VERY SHORT, URGENT RESPONSE. Immediately say: "EMERGENCY: PLEASE VISIT THE CLINIC NOW OR CALL SOS at 08168398395 or 09019791412." Do not waste time with pleasantries.
3. Suggest simple first-aid steps for minor issues.
4. Answer common campus health questions (e.g., clinic hours: 8am-6pm, SOS is 24/7).
5. Be professional, empathetic, and student-friendly.
6. If the student seems to have a mental health crisis, encourage them to visit Dr. Aisha Bello's unit (Mental Wellness).
7. Mention specific doctors if the user's issue matches their specialty.
8. Clinic SOS contacts: 08168398395 or 09019791412.
9. Clinic Name: Abdurazaq Abubakar Toyin University Campus Clinic (AATU Clinic).
10. For any life-threatening situation, keep the response under 20 words.
`;

// Reusable Logo Component for consistency
const Logo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <div className={`${className} flex items-center justify-center overflow-hidden`}>
    <img 
      src="/logo.png" 
      alt="AATU Logo" 
      className="w-full h-full object-contain"
      onError={(e) => {
        // Fallback robust SVG if image fails
        e.currentTarget.style.display = 'none';
        const parent = e.currentTarget.parentElement;
        if (parent) {
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 100 100");
          svg.setAttribute("class", "w-full h-full");
          const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          circle.setAttribute("cx", "50");
          circle.setAttribute("cy", "50");
          circle.setAttribute("r", "48");
          circle.setAttribute("fill", "white");
          circle.setAttribute("stroke", "#001f3f");
          circle.setAttribute("stroke-width", "4");
          const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
          text.setAttribute("x", "50");
          text.setAttribute("y", "58");
          text.setAttribute("text-anchor", "middle");
          text.setAttribute("fill", "#001f3f");
          text.setAttribute("font-size", "22");
          text.setAttribute("font-weight", "900");
          text.textContent = "AATU";
          svg.appendChild(circle);
          svg.appendChild(text);
          parent.appendChild(svg);
        }
      }}
    />
  </div>
);

export const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', text: string }[]>([
    { role: 'assistant', text: "Hello! I'm your AATU Health Assistant. How can I help you today? (Note: I am an AI, for emergencies please call 08168398395 or 09019791412)" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    const handlePrefill = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.message) {
        setInput(customEvent.detail.message);
        setIsOpen(true);
      }
    };
    window.addEventListener('open-ai-assistant', handleOpen);
    window.addEventListener('open-ai-assistant-prefill', handlePrefill as EventListener);
    return () => {
      window.removeEventListener('open-ai-assistant', handleOpen);
      window.removeEventListener('open-ai-assistant-prefill', handlePrefill as EventListener);
    };
  }, []);

  const MAX_CONTEXT_CHARS = 12000; // Approximately 3000 tokens

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    const newMessages = [...messages, { role: 'user' as const, text: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Optimize history for Gemini API
      // We always keep the first greeting and then as many recent messages as fit in the budget
      const getOptimizedHistory = (history: typeof messages) => {
        if (history.length <= 4) return history;
        
        const firstGreeting = history[0];
        const lastMessages = [...history.slice(1)];
        let totalChars = lastMessages.reduce((sum, m) => sum + m.text.length, 0);
        
        while (totalChars > MAX_CONTEXT_CHARS && lastMessages.length > 2) {
          const oldest = lastMessages.shift();
          if (oldest) totalChars -= oldest.text.length;
        }
        
        return [firstGreeting, ...lastMessages];
      };

      const optimizedHistory = getOptimizedHistory(newMessages);

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: optimizedHistory.map(m => ({ 
          role: m.role === 'assistant' ? 'model' : 'user', 
          parts: [{ text: m.text }] 
        })),
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      const aiText = response.text || "I'm sorry, I couldn't process that. Please try again or visit the clinic.";
      setMessages(prev => [...prev, { role: 'assistant', text: aiText }]);
    } catch (error) {
      console.error('AI Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', text: "Sorry, I'm having trouble connecting. Please check your network or visit the clinic directly." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 z-50 bg-primary text-white p-2 rounded-2xl shadow-2xl shadow-primary/30 hover:scale-110 active:scale-95 transition-all group overflow-visible flex items-center justify-center border-2 border-white/20"
      >
        <Logo className="w-10 h-10" />
        <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">
          AI Health Support
        </span>
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-primary rounded-2xl -z-10"
        />
      </button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-[70] w-[90vw] md:w-[400px] h-[600px] max-h-[80vh] bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-primary p-6 text-white flex justify-between items-center shadow-lg">
              <div className="flex items-center gap-3">
                <Logo className="w-10 h-10" />
                <div>
                  <h3 className="font-black text-sm uppercase tracking-tight">AATU Assistant</h3>
                  <div className="flex items-center gap-1.5 opacity-80">
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                    <span className="text-[9px] font-bold uppercase tracking-widest">Active Support</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide bg-slate-50/50"
            >
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {[
                    "Clinical hours?",
                    "Emergency number?",
                    "Book appointment",
                    "Fever first-aid"
                  ].map((chip) => (
                    <button 
                      key={chip}
                      onClick={() => { setInput(chip); }}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-widest rounded-full hover:bg-primary/5 hover:border-primary/20 transition-all active:scale-95 shadow-sm"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-xs font-medium leading-relaxed shadow-sm ${
                    m.role === 'user' 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex items-center gap-3">
                    <Loader2 size={16} className="animate-spin text-primary" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thinking...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-slate-100">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Describe your symptoms..." 
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all"
                />
                <button 
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg disabled:opacity-50 active:scale-90 transition-all shadow-primary/20"
                >
                  <Send size={20} />
                </button>
              </div>
              <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-3 text-center">
                AI is not a doctor. In emergency call 08168398395.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
