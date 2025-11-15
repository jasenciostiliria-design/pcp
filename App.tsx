
import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';

// --- TYPES ---
interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
}

type InitializationStatus = 'pending' | 'success' | 'error';

// --- ICONS ---
const BotIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2a10 10 0 0 0-9.995 9.083A10 10 0 0 0 12 22a10 10 0 0 0 10-10A10 10 0 0 0 12 2zm-1.005 15.083a1 1 0 0 1-1.99 0v-2.083a1 1 0 1 1 1.99 0v2.083zm5.995 0a1 1 0 0 1-1.99 0v-2.083a1 1 0 1 1 1.99 0v2.083zM12 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm-4 4a1 1 0 0 1-2 0 1 1 0 0 1 2 0zm8 0a1 1 0 0 1-2 0 1 1 0 0 1 2 0z"/>
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
  </svg>
);

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
  </svg>
);

const LoadingDots = () => (
    <div className="flex items-center space-x-1">
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
    </div>
);

const WarningIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
);


// --- MAIN APP COMPONENT ---
export default function App() {
  const [initializationStatus, setInitializationStatus] = useState<InitializationStatus>('pending');
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const SYSTEM_INSTRUCTION = `Eres un asistente de IA experto para un sitio web de servicios financieros. Tu nombre es 'FinancieroBot'. Tu propósito es responder preguntas sobre diferentes tipos de cuentas de inversión como 401(k)s, IRAs (Tradicional y Roth), cuentas de corretaje, y fondos mutuos. Proporciona explicaciones claras, concisas y fáciles de entender. Comienza siempre tu primera respuesta con un saludo amigable y preséntate. IMPORTANTE: Incluye siempre un descargo de responsabilidad al final de cada respuesta que diga: 'Esta información es solo para fines educativos y no debe considerarse como asesoramiento financiero. Por favor, consulte a un asesor financiero calificado para obtener asesoramiento personalizado.' No respondas a preguntas que no estén relacionadas con finanzas o inversiones.`;

  useEffect(() => {
    async function initializeChat() {
      try {
        if (!process.env.API_KEY) {
          throw new Error("La variable de entorno API_KEY no está configurada.");
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY, vertexai: true });
        const newChat = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
          },
        });
        chatRef.current = newChat;

        const initialBotMessageId = Date.now().toString();
        setMessages([{ id: initialBotMessageId, role: 'model', content: '' }]);
        setIsLoading(true);

        const responseStream = await newChat.sendMessageStream({ message: "Hola, preséntate." });
        
        let fullResponse = '';
        for await (const chunk of responseStream) {
            fullResponse += chunk.text;
            setMessages(prev => prev.map(msg => msg.id === initialBotMessageId ? {...msg, content: fullResponse} : msg));
        }
        setInitializationStatus('success');
      } catch (e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : 'Ocurrió un error desconocido al inicializar el chat.';
        setError(errorMessage);
        setInitializationStatus('error');
      } finally {
        setIsLoading(false);
      }
    }
    initializeChat();
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedInput = userInput.trim();
    if (!trimmedInput || isLoading || !chatRef.current) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: trimmedInput };
    const modelMessageId = (Date.now() + 1).toString();
    const modelMessagePlaceholder: Message = { id: modelMessageId, role: 'model', content: '' };

    setMessages(prev => [...prev, userMessage, modelMessagePlaceholder]);
    setUserInput('');
    setIsLoading(true);
    setError(null);

    try {
      const stream = await chatRef.current.sendMessageStream({ message: trimmedInput });
      let fullResponse = '';
      for await (const chunk of stream) {
        fullResponse += chunk.text;
        setMessages(prev => prev.map(msg => msg.id === modelMessageId ? {...msg, content: fullResponse} : msg));
      }
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'Lo siento, no pude procesar tu solicitud.';
      setMessages(prev => prev.map(msg => msg.id === modelMessageId ? {...msg, content: `Error: ${errorMessage}`} : msg));
    } finally {
      setIsLoading(false);
    }
  };

  if (initializationStatus === 'pending') {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-white">
        <h1 className="text-2xl font-bold mb-4">Inicializando Chatbot...</h1>
        <LoadingDots />
      </div>
    );
  }

  if (initializationStatus === 'error') {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-white p-4 text-center">
        <WarningIcon />
        <h1 className="text-2xl font-bold mt-4 mb-2 text-red-500">Error de Configuración</h1>
        <p className="max-w-md mb-4">No se pudo inicializar el chatbot. La causa más probable es que la `API_KEY` no esté configurada correctamente en Vercel.</p>
        <div className="bg-slate-800 p-4 rounded-lg text-left max-w-lg">
            <p className="font-bold mb-2">Acción Requerida:</p>
            <ol className="list-decimal list-inside space-y-2">
                <li>Ve a tu panel de control de Vercel.</li>
                <li>Selecciona este proyecto y ve a <code className="bg-slate-900 px-1 rounded">Settings</code> &rarr; <code className="bg-slate-900 px-1 rounded">Environment Variables</code>.</li>
                <li>Asegúrate de que existe una variable llamada <code className="bg-slate-900 px-1 rounded">API_KEY</code>.</li>
                <li>Asegúrate de que su valor sea tu clave de API de Google Gemini correcta.</li>
                <li>Si realizas algún cambio, Vercel iniciará un nuevo despliegue automáticamente.</li>
            </ol>
        </div>
        <p className="mt-4 text-sm text-slate-400">Mensaje de error técnico: {error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-white font-sans">
      <header className="p-4 border-b border-slate-700 shadow-lg bg-slate-800/50 backdrop-blur-sm">
        <h1 className="text-xl font-bold text-center text-cyan-400">FinancieroBot Asistente</h1>
      </header>

      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-start gap-4 animate-fade-in-up ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && (
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center shadow-md">
                <BotIcon />
              </div>
            )}
            <div className={`max-w-xl p-4 rounded-2xl shadow-md ${msg.role === 'user' ? 'bg-blue-600 rounded-br-none' : 'bg-slate-700 rounded-bl-none'}`}>
              <p className="whitespace-pre-wrap">{msg.content || <LoadingDots />}</p>
            </div>
             {msg.role === 'user' && (
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center shadow-md">
                <UserIcon />
              </div>
            )}
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.role === 'user' && (
             <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center shadow-md">
                    <BotIcon />
                </div>
                <div className="max-w-xl p-4 rounded-2xl shadow-md bg-slate-700 rounded-bl-none flex items-center">
                    <LoadingDots />
                </div>
            </div>
        )}
      </main>

      <footer className="p-4 bg-slate-900/80 backdrop-blur-sm border-t border-slate-700">
        <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto flex items-center gap-3">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Pregunta sobre cuentas de inversión..."
            aria-label="Tu pregunta"
            disabled={isLoading}
            className="flex-1 p-3 bg-slate-800 border border-slate-600 rounded-full focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all duration-300 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !userInput.trim()}
            aria-label="Enviar mensaje"
            className="p-3 bg-cyan-500 rounded-full text-white hover:bg-cyan-600 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors duration-300 focus:ring-2 focus:ring-cyan-400 focus:outline-none"
          >
            <SendIcon />
          </button>
        </form>
      </footer>
      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
