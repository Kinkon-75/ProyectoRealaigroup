import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { Send, Loader2, X, Minimize2, Maximize2, Sparkles, Bot } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ReactMarkdown from 'react-markdown';

// Animated Galaxy Leo Ball
function GalaxyOrb({ onClick, isOpen }) {
  return (
    <motion.div
      onClick={onClick}
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.92 }}
      className="relative cursor-pointer select-none"
      style={{ width: 68, height: 68 }}
    >
      {/* Outer rotating ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 rounded-full"
        style={{
          background: 'conic-gradient(from 0deg, #7c3aed, #2563eb, #06b6d4, #a855f7, #f59e0b, #7c3aed)',
          padding: 3,
        }}
      >
        <div className="w-full h-full rounded-full bg-slate-950" />
      </motion.div>

      {/* Middle glow ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-1 rounded-full"
        style={{
          background: 'conic-gradient(from 180deg, #06b6d4, #7c3aed, #f59e0b, #06b6d4)',
          opacity: 0.5,
          filter: 'blur(2px)',
        }}
      />

      {/* Core galaxy */}
      <motion.div
        animate={{ scale: [1, 1.06, 1], opacity: [0.9, 1, 0.9] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-2 rounded-full flex items-center justify-center"
        style={{
          background: 'radial-gradient(circle at 35% 35%, #a78bfa, #6366f1 40%, #1e1b4b 80%)',
          boxShadow: '0 0 20px 6px rgba(139,92,246,0.5), 0 0 40px 10px rgba(99,102,241,0.3)',
        }}
      >
        {/* Stars */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: i % 2 === 0 ? 2 : 3,
              height: i % 2 === 0 ? 2 : 3,
              top: `${20 + i * 12}%`,
              left: `${15 + i * 14}%`,
            }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.5 + i * 0.3, repeat: Infinity, delay: i * 0.4 }}
          />
        ))}
        <span className="text-white font-black text-sm z-10 drop-shadow">Leo</span>
      </motion.div>

      {/* Pulse ring */}
      <motion.div
        animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute inset-0 rounded-full border-2 border-purple-400"
      />

      {isOpen && (
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"
        />
      )}
    </motion.div>
  );
}

export default function LeoAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [posY, setPosY] = useState(300);
  const [isDragging, setIsDragging] = useState(false);
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);
  const dragStartY = useRef(null);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!conversationId) return;
    const unsubscribe = base44.agents.subscribeToConversation(conversationId, (data) => {
      setMessages(data.messages || []);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [conversationId]);

  const handleOpen = async () => {
    if (isOpen) { setIsOpen(false); return; }
    setIsOpen(true);
    if (!user) return;
    if (!conversationId) {
      try {
        const conv = await base44.agents.createConversation({
          agent_name: 'real_estate_super_agent',
          metadata: { name: 'Leo - Super Agente', description: 'Asistente con superpoderes' }
        });
        setConversationId(conv.id);
        setMessages([{
          role: 'assistant',
          content: '¡Hola! Soy **Leo** 🌌✨ — tu Super Agente IA, Asistente de Oficina y Experto en Marketing Digital.\n\n**Cuéntame el nombre de tu negocio y qué ofreces**, y te crearé una **estrategia de marketing completa** con contenido listo para publicar en:\n\n📱 Instagram · Facebook · TikTok · Twitter/X\n💼 LinkedIn · YouTube · Pinterest · Reddit\n✉️ Email Marketing · WhatsApp Business · Google\n\n**¡Con links directos para publicar con un clic!**\n\nTambién puedo hacer:\n📄 Contratos y documentos legales completos\n🧾 Facturas y documentos financieros\n🖨️ Todo listo para imprimir o enviar por email\n\n¿Por dónde empezamos?'
        }]);
      } catch (e) { console.error(e); }
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    if (!user) { 
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Para usar a Leo necesitas **iniciar sesión**. Haz clic en el botón de acceso en la barra de navegación.' }]);
      setInput('');
      return;
    }
    if (!conversationId) return;
    const msg = input.trim();
    setInput('');
    setIsLoading(true);
    try {
      const conv = await base44.agents.getConversation(conversationId);
      await base44.agents.addMessage(conv, { role: 'user', content: msg });
    } catch (e) {
      console.error(e);
      setIsLoading(false);
    }
  };

  // Drag logic
  const handleMouseDown = (e) => {
    dragStartY.current = e.clientY - posY;
    setIsDragging(true);
  };
  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e) => {
      const newY = e.clientY - dragStartY.current;
      const maxY = window.innerHeight - 120;
      setPosY(Math.max(80, Math.min(newY, maxY)));
    };
    const onUp = () => setIsDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [isDragging]);

  const suggestedActions = [
    '📄 Contrato de compra-venta completo',
    '🧾 Factura profesional con IVA',
    '🚀 Estrategia marketing digital completa',
    '✉️ Email formal listo para enviar',
    '📱 Posts para TODAS las redes sociales',
    '👔 Contrato de trabajo',
    '📣 Campaña con links para publicar ya',
    '📊 Informe ejecutivo de mercado',
    '🎯 Calendario editorial 30 días',
    '🤝 Acuerdo de confidencialidad (NDA)',
    '📝 Contrato de arrendamiento',
    '💰 Cotización / Proforma profesional',
  ];

  return (
    <div
      ref={containerRef}
      className="fixed right-5 z-50"
      style={{ top: posY }}
    >
      {/* Draggable handle + orb */}
      <div
        onMouseDown={handleMouseDown}
        className={`${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        <GalaxyOrb onClick={handleOpen} isOpen={isOpen} />
        <motion.div
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mt-1 text-center"
        >
          <span className="text-[9px] font-bold text-purple-700 bg-white/90 rounded-full px-1.5 py-0.5 shadow">LEO AI</span>
        </motion.div>
      </div>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7, x: 40 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.7, x: 40 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="absolute right-20 top-0 w-[380px] shadow-2xl rounded-2xl overflow-hidden border border-purple-200"
            style={{ maxHeight: isMinimized ? 56 : 600 }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-800 via-purple-800 to-blue-800 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-indigo-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">Leo — Oficina & Marketing IA 🌌</p>
                  <p className="text-purple-200 text-xs">Contratos · Marketing · Redes · PDF · Email</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" onClick={() => setIsMinimized(!isMinimized)} className="h-7 w-7 text-white hover:bg-white/10">
                  {isMinimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
                </Button>
                <Button size="icon" variant="ghost" onClick={() => setIsOpen(false)} className="h-7 w-7 text-white hover:bg-white/10">
                  <X className="w-3 h-3" />
                </Button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="bg-white h-[420px] overflow-y-auto p-4 space-y-3">
                  {messages.length === 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-slate-600 text-center mb-2">⚡ Oficina completa — elige o escribe:</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {suggestedActions.map((action, i) => (
                          <button key={i} onClick={() => setInput(action)}
                            className="w-full text-left text-[11px] p-2 rounded-lg bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 hover:border-purple-400 hover:from-purple-100 hover:to-indigo-100 transition-all text-slate-700 font-medium leading-tight">
                            {action}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {messages.map((msg, idx) => (
                    <motion.div key={idx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      {msg.role === 'assistant' && (
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                          <span className="text-white text-[8px] font-black">L</span>
                        </div>
                      )}
                      <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs ${msg.role === 'user'
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-tr-sm'
                        : 'bg-slate-100 text-slate-800 rounded-tl-sm'}`}>
                        {msg.role === 'assistant' ? (
                          <ReactMarkdown className="prose prose-xs max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
                            components={{
                              p: ({ children }) => <p className="my-1 text-xs leading-relaxed">{children}</p>,
                              ul: ({ children }) => <ul className="my-1 ml-3 list-disc text-xs">{children}</ul>,
                              li: ({ children }) => <li className="text-xs">{children}</li>,
                              strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                              h1: ({ children }) => <h1 className="font-bold text-sm my-1">{children}</h1>,
                              h2: ({ children }) => <h2 className="font-bold text-xs my-1">{children}</h2>,
                              h3: ({ children }) => <h3 className="font-semibold text-xs my-1">{children}</h3>,
                            }}>
                            {msg.content}
                          </ReactMarkdown>
                        ) : (
                          <p className="text-xs">{msg.content}</p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                        <span className="text-white text-[8px] font-black">L</span>
                      </div>
                      <div className="bg-slate-100 rounded-2xl px-3 py-2 flex gap-1">
                        {[0, 1, 2].map(i => (
                          <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-purple-500"
                            animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }} />
                        ))}
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="bg-white border-t border-purple-100 p-3">
                  <div className="flex gap-2">
                    <Input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                      placeholder="Pídele cualquier cosa a Leo..."
                      className="flex-1 text-xs h-9 border-purple-200 focus:border-purple-400"
                      disabled={isLoading}
                    />
                    <Button onClick={handleSend} disabled={!input.trim() || isLoading}
                      size="sm" className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 h-9 w-9 p-0">
                      {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    </Button>
                  </div>
                  <p className="text-center text-[10px] text-purple-400 mt-1.5">Leo = Oficina + Marketing Digital + IA 🚀✨</p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}