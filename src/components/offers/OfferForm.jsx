import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DollarSign, Send, MessageSquare, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function OfferForm({ listing, user, onSubmit, isLoading }) {
  const [amount, setAmount] = useState(listing?.price || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!amount || amount <= 0) {
      setError('Por favor ingresa un monto válido');
      return;
    }
    
    setError('');
    onSubmit({
      listing_id: listing.id,
      listing_title: listing.title,
      from_email: user.email,
      from_name: user.full_name,
      to_email: listing.owner_email,
      amount: parseFloat(amount),
      currency: listing.currency || 'MXN',
      message,
      status: 'pending'
    });
  };

  const suggestedAmounts = listing?.price ? [
    Math.round(listing.price * 0.9),
    listing.price,
    Math.round(listing.price * 1.1)
  ] : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="border-0 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-t-lg">
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Hacer una oferta
          </CardTitle>
          <CardDescription className="text-teal-100">
            Envía tu propuesta al publicador
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="amount">Monto de tu oferta</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">
                  $
                </span>
                <Input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="pl-8 text-lg font-semibold"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                  {listing?.currency || 'MXN'}
                </span>
              </div>
            </div>

            {suggestedAmounts.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-slate-500">Montos sugeridos</Label>
                <div className="flex gap-2">
                  {suggestedAmounts.map((suggested) => (
                    <Button
                      key={suggested}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setAmount(suggested)}
                      className={amount === suggested ? 'border-teal-500 bg-teal-50' : ''}
                    >
                      ${suggested.toLocaleString()}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="message">
                <MessageSquare className="w-4 h-4 inline mr-1" />
                Mensaje (opcional)
              </Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Escribe un mensaje para el publicador..."
                rows={3}
              />
            </div>

            <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600">
              <p className="font-medium mb-1">📌 Información de la oferta:</p>
              <ul className="space-y-1 text-xs">
                <li>• Tu oferta será enviada al publicador</li>
                <li>• Recibirás una notificación cuando respondan</li>
                <li>• Podrás negociar hasta llegar a un acuerdo</li>
              </ul>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-teal-600 hover:bg-teal-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span>
                  Enviando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  Enviar oferta
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}