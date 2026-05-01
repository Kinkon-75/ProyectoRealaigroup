import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Bot, Send, Loader2, Sparkles, Lock,
  MessageSquare, Globe, TrendingUp, AlertCircle,
  Zap, Megaphone, FileText, Mail
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';

const AGENTS = [
  {
    key: 'real_estate_super_agent',
    name: 'LEO — Super Agente',
    desc: 'Oficina completa: contratos, análisis inmobiliario, CRM',
    icon: Bot,
    color: 'from-slate-700 to-slate-900',
    badge: 'Oficina IA',
    welcome: '¡Hola! Soy **LEO**, tu Super Agente IA de RealAIGroup 🤖✨\n\nPuedo generarte al instante:\n- 📄 **Contratos** de Compra-Venta, Alquiler y Servicios\n- 🧾 **Facturas** profesionales en formato PDF\n- ✉️ **Correspondencia y emails** formales\n- 🏢 **Análisis de mercado** global\n- 📊 **Reportes avanzados** de inversión y rentabilidad\n\n¿Qué necesitas hoy?',
  },
  {
    key: 'leo_autonomous_agent',
    name: 'LEO PRO — Agente Autónomo',
    desc: 'Marketing digital completo + acción autónoma en tu nombre',
    icon: Zap,
    color: 'from-purple-700 to-indigo-900',
    badge: 'Autónomo IA',
    welcome: '¡Hola! Soy **LEO PRO** ⚡🌌 — Tu Agente Autónomo de IA.\n\nTengo **POTESTAD COMPLETA** para actuar en tu nombre:\n\n📣 **MARKETING DIGITAL** — Dime tu negocio y crearé estrategia completa lista para publicar en Instagram, Facebook, TikTok, Twitter/X, LinkedIn, YouTube y más 🔗 ¡Con links directos!\n\n✉️ **EMAILS** — Redacto y envío emails profesionales\n📄 **DOCUMENTOS PDF** — Contratos, facturas, cotizaciones\n🏘️ **REAL ESTATE** — Compra, venta, renta, análisis\n🛍️ **PRODUCTOS & SERVICIOS** — Marketing para cualquier negocio\n\n¿Qué necesitas que haga HOY?',
  },
];

export default function SuperAgentPage() {
  const [selectedAgent, setSelectedAgent] = useState(AGENTS[0]);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: membership } = useQuery({
    queryKey: ['currentMembership', user?.email],
    queryFn: async () => {
      const memberships = await base44.entities.Membership.filter({ 
        user_email: user.email, 
        status: 'active' 
      });
      return memberships[0];
    },
    enabled: !!user?.email,
  });

  const hasActiveMembership = membership?.status === 'active';

  useEffect(() => {
    if (hasActiveMembership) {
      setConversationId(null);
      setMessages([]);
      initializeConversation(selectedAgent);
    }
  }, [hasActiveMembership, selectedAgent]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!conversationId) return;

    const unsubscribe = base44.agents.subscribeToConversation(conversationId, (data) => {
      setMessages(data.messages || []);
      setIsStreaming(false);
    });

    return () => unsubscribe();
  }, [conversationId]);

  const initializeConversation = async (agent = selectedAgent) => {
    try {
      const conversation = await base44.agents.createConversation({
        agent_name: agent.key,
        metadata: { name: `Sesión ${agent.name}`, description: agent.desc }
      });
      setConversationId(conversation.id);
      setMessages([{ role: 'assistant', content: agent.welcome }]);
    } catch (error) {
      console.error('Error initializing conversation:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !conversationId || isStreaming) return;

    const userMessage = input.trim();
    setInput('');
    setIsStreaming(true);

    try {
      const conversation = await base44.agents.getConversation(conversationId);
      await base44.agents.addMessage(conversation, {
        role: 'user',
        content: userMessage
      });
    } catch (error) {
      console.error('Error sending message:', error);
      setIsStreaming(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Lock className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Acceso Restringido</h2>
            <p className="text-slate-500 mb-6">
              Debes iniciar sesión para acceder al Super Agente
            </p>
            <Button 
              onClick={() => base44.auth.redirectToLogin()}
              className="bg-slate-800 hover:bg-slate-900"
            >
              Iniciar sesión
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!hasActiveMembership) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
              <Bot className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Super Agente IA</h2>
            <Badge className="mb-4 bg-amber-100 text-amber-800">
              <Sparkles className="w-3 h-3 mr-1" />
              Membresía requerida
            </Badge>
            <p className="text-slate-600 mb-6">
              El Super Agente es una herramienta exclusiva para miembros. Obtén acceso a consultas 
              inmobiliarias globales con IA conectada a los mercados de El Salvador, España, Estados Unidos e Italia.
            </p>
            <Link to={createPageUrl('Pricing')}>
              <Button className="bg-slate-800 hover:bg-slate-900 w-full">
                Ver planes de membresía
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white py-8 border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center gap-4 mb-6">
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${selectedAgent.color} flex items-center justify-center shadow-lg`}>
              <selectedAgent.icon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                {selectedAgent.name}
                <Sparkles className="w-6 h-6 text-amber-400" />
              </h1>
              <p className="text-slate-300">{selectedAgent.desc}</p>
            </div>
          </div>

          {/* Agent Selector */}
          <div className="flex flex-wrap gap-3">
            {AGENTS.map(agent => (
              <button key={agent.key} onClick={() => setSelectedAgent(agent)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${
                  selectedAgent.key === agent.key
                    ? 'bg-white text-slate-900 border-white shadow-lg'
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}>
                <agent.icon className="w-4 h-4" />
                {agent.name}
                <Badge className={`text-xs px-1.5 py-0.5 ${selectedAgent.key === agent.key ? 'bg-slate-200 text-slate-700' : 'bg-white/20 text-white'}`}>
                  {agent.badge}
                </Badge>
              </button>
            ))}
          </div>

          {/* Capabilities badges */}
          <div className="flex flex-wrap gap-2 mt-4">
            {selectedAgent.key === 'leo_autonomous_agent' ? (
              <>
                <Badge className="bg-purple-500/20 text-purple-200 border-purple-500/30"><Megaphone className="w-3 h-3 mr-1" />Marketing Digital</Badge>
                <Badge className="bg-blue-500/20 text-blue-200 border-blue-500/30"><Mail className="w-3 h-3 mr-1" />Envío de Emails</Badge>
                <Badge className="bg-green-500/20 text-green-200 border-green-500/30"><FileText className="w-3 h-3 mr-1" />Documentos PDF</Badge>
                <Badge className="bg-amber-500/20 text-amber-200 border-amber-500/30"><Zap className="w-3 h-3 mr-1" />Acción Autónoma</Badge>
              </>
            ) : (
              <>
                <Badge className="bg-white/10 text-white border-white/20"><Globe className="w-3 h-3 mr-1" />4 países</Badge>
                <Badge className="bg-white/10 text-white border-white/20"><TrendingUp className="w-3 h-3 mr-1" />Datos en tiempo real</Badge>
                <Badge className="bg-white/10 text-white border-white/20"><MessageSquare className="w-3 h-3 mr-1" />Consultas ilimitadas</Badge>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Card className="border-0 shadow-2xl h-[calc(100vh-300px)] flex flex-col bg-white/95 backdrop-blur-sm">
          {/* Messages */}
          <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] ${
                    message.role === 'user' 
                      ? 'bg-slate-800 text-white rounded-2xl rounded-tr-sm' 
                      : 'bg-slate-100 text-slate-900 rounded-2xl rounded-tl-sm'
                  } px-4 py-3`}>
                    {message.role === 'assistant' ? (
                      <ReactMarkdown className="prose prose-sm max-w-none">
                        {message.content}
                      </ReactMarkdown>
                    ) : (
                      <p className="text-sm">{message.content}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isStreaming && (
              <div className="flex justify-start">
                <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-4 py-3">
                  <Loader2 className="w-5 h-5 animate-spin text-slate-600" />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </CardContent>

          {/* Input */}
          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Escribe tu consulta sobre inmobiliaria, servicios, productos o rentas..."
                className="flex-1"
                disabled={isStreaming}
              />
              <Button 
                onClick={handleSendMessage}
                disabled={!input.trim() || isStreaming}
                className="bg-slate-800 hover:bg-slate-900"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-slate-500 mt-2 text-center">
              El Super Agente tiene acceso a datos de El Salvador 🇸🇻, España 🇪🇸, Estados Unidos 🇺🇸 e Italia 🇮🇹
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}