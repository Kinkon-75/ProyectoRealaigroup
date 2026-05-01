import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Send, Loader2, Sparkles, TrendingUp, Globe, Search, BarChart3, MessageCircle, AlertCircle } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useLanguage } from '../components/LanguageContext';
import LeoAgent from '../components/LeoAgent';

export default function MarketIntelligencePage() {
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useLanguage();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  useEffect(() => {
    const initConversation = async () => {
      if (!user) return;
      try {
        const conversation = await base44.agents.createConversation({
          agent_name: 'market_intelligence_agent',
          metadata: { name: 'Consulta de Mercado', description: 'Inteligencia de mercados globales' }
        });
        setConversationId(conversation.id);
        setMessages(conversation.messages || []);
      } catch (error) {
        console.error('Error creating conversation:', error);
      }
    };
    initConversation();
  }, [user]);

  useEffect(() => {
    if (!conversationId) return;
    const unsubscribe = base44.agents.subscribeToConversation(conversationId, (data) => {
      setMessages(data.messages || []);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [conversationId]);

  const handleSend = async () => {
    if (!input.trim() || !conversationId || isLoading) return;
    const userMessage = input;
    setInput('');
    setIsLoading(true);
    try {
      const conversation = await base44.agents.getConversation(conversationId);
      await base44.agents.addMessage(conversation, { role: 'user', content: userMessage });
    } catch (error) {
      console.error('Error sending message:', error);
      setIsLoading(false);
    }
  };

  const suggestedQueries = [t.intelligence.suggested1, t.intelligence.suggested2, t.intelligence.suggested3, t.intelligence.suggested4];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-4 py-2 rounded-full mb-4">
            <Sparkles className="w-5 h-5" />
            <span className="font-semibold">{t.intelligence.badge}</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">{t.intelligence.title}</h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">{t.intelligence.desc}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">{t.intelligence.globalData}</h3>
                <p className="text-xs text-slate-400">{t.intelligence.globalDataDesc}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">{t.intelligence.realTime}</h3>
                <p className="text-xs text-slate-400">{t.intelligence.realTimeDesc}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">{t.intelligence.aiAnalysis}</h3>
                <p className="text-xs text-slate-400">{t.intelligence.aiAnalysisDesc}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur-sm">
          <CardContent className="p-0">
            <div className="h-[500px] overflow-y-auto p-6 space-y-4">
              {!user ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mb-4">
                    <AlertCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{t.intelligence.membershipRequired}</h3>
                  <p className="text-slate-500 mb-6">{t.intelligence.membershipDesc}</p>
                  <Button onClick={() => window.location.href = createPageUrl('Pricing')}
                    className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
                    {t.intelligence.viewPlans}
                  </Button>
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mb-4">
                    <MessageCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{t.intelligence.askAnything}</h3>
                  <p className="text-slate-500 mb-6">{t.intelligence.askDesc}</p>
                  <div className="grid md:grid-cols-2 gap-3 w-full max-w-2xl">
                    {suggestedQueries.map((query, idx) => (
                      <button key={idx} onClick={() => setInput(query)}
                        className="text-left p-3 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-sm text-slate-600 hover:text-blue-600">
                        <Search className="w-4 h-4 inline mr-2 text-slate-400" />
                        {query}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <AnimatePresence>
                  {messages.map((message, idx) => (
                    <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] ${message.role === 'user' ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white' : 'bg-slate-100 text-slate-900'} rounded-2xl px-4 py-3`}>
                        {message.role === 'user' ? (
                          <p className="text-sm">{message.content}</p>
                        ) : (
                          <ReactMarkdown className="prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
                            components={{
                              p: ({ children }) => <p className="my-2 leading-relaxed text-sm">{children}</p>,
                              ul: ({ children }) => <ul className="my-2 ml-4 list-disc text-sm space-y-1">{children}</ul>,
                              ol: ({ children }) => <ol className="my-2 ml-4 list-decimal text-sm space-y-1">{children}</ol>,
                              li: ({ children }) => <li className="text-sm">{children}</li>,
                              h1: ({ children }) => <h1 className="text-lg font-bold my-2">{children}</h1>,
                              h2: ({ children }) => <h2 className="text-base font-bold my-2">{children}</h2>,
                              h3: ({ children }) => <h3 className="text-sm font-bold my-2">{children}</h3>,
                              strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
                            }}>
                            {message.content}
                          </ReactMarkdown>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
              {isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="bg-slate-100 rounded-2xl px-4 py-3">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  </div>
                </motion.div>
              )}
            </div>
            <div className="border-t p-4 bg-slate-50">
              <div className="flex gap-3">
                <Input value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  placeholder={t.intelligence.inputPlaceholder}
                  className="flex-1 bg-white" disabled={isLoading || !user} />
                <Button onClick={handleSend} disabled={isLoading || !input.trim() || !user}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-slate-400 text-sm">{t.intelligence.poweredBy}</p>
        </div>
      </div>

      {/* Leo - Super Agente flotante */}
      <LeoAgent />
    </div>
  );
}