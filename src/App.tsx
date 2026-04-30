/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  MoreVertical, 
  Mic, 
  Plus, 
  Camera, 
  Smile, 
  Paperclip, 
  Check, 
  CheckCheck,
  Pencil,
  Calendar,
  X,
  Phone,
  Video
} from 'lucide-react';

// --- Types ---
type Sender = 'bot' | 'user';

interface Message {
  id: string;
  sender: Sender;
  text?: string;
  timestamp: string;
  type?: 'text' | 'summary' | 'options';
  options?: ActionOption[];
  summaryData?: DayAvailability[];
}

interface DayAvailability {
  day: string;
  slots: string[];
}

interface ActionOption {
  label: string;
  icon?: string;
  nextStep: string;
  color?: string;
}

// --- Initial Data ---
const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      text: '¡Hola! Queremos confirmar tu disponibilidad para el próximo periodo académico.',
      timestamp: '10:42 AM',
    },
    {
      id: '2',
      sender: 'bot',
      text: 'Tu disponibilidad anterior fue: Lunes a Viernes, 08:00 - 12:00.',
      timestamp: '10:42 AM',
    }
  ]);

  const [currentStep, setCurrentStep] = useState('initial');
  const [dayIndex, setDayIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const addMessage = (msg: Omit<Message, 'id' | 'timestamp'>) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [
      ...prev,
      { ...msg, id: Math.random().toString(36).substr(2, 9), timestamp }
    ]);
  };

  const handleAction = (option: ActionOption) => {
    // Add user message
    addMessage({ sender: 'user', text: option.label });

    // Handle bot response logic
    setTimeout(() => {
      processNextStep(option.nextStep);
    }, 600);
  };

  const processNextStep = (step: string) => {
    switch (step) {
      case 'confirm_full':
        addMessage({
          sender: 'bot',
          text: 'Excelente. Aquí tienes el resumen de tu disponibilidad semanal: Lunes a Viernes: 08:00 – 12:00, 14:00 – 16:00.'
        });
        setCurrentStep('summary_full');
        break;
      case 'revisar_intro':
        addMessage({
          sender: 'bot',
          text: 'Entendido. Revisaremos tu disponibilidad día por día. Podrás confirmar, agregar o quitar horas de tu horario anterior.'
        });
        setCurrentStep('revisar_intro');
        break;
      case 'start_day_by_day':
        setDayIndex(0);
        addMessage({
          sender: 'bot',
          text: `Lunes: disponibilidad anterior: 8:00–12:00, 14:00–16:00.`
        });
        setCurrentStep('edit_day');
        break;
      case 'keep_equal':
        if (dayIndex < DAYS.length - 1) {
          const nextDay = DAYS[dayIndex + 1];
          addMessage({
            sender: 'bot',
            text: `${DAYS[dayIndex]} guardado.\n${nextDay}: disponibilidad anterior: 8:00–12:00, 14:00–16:00.`
          });
          setDayIndex(prev => prev + 1);
        } else {
          addMessage({
            sender: 'bot',
            text: '¡Listo! Hemos terminado la revisión. Aquí tienes tu resumen final para el nuevo periodo. ¿Confirmamos?'
          });
          setCurrentStep('final_summary');
        }
        break;
      case 'add_hours':
        addMessage({
          sender: 'bot',
          text: `Perfecto, dime el nuevo bloque para el ${DAYS[dayIndex]}. Puedes escribirlo (ej: 16:00 a 18:00) o seleccionar uno de aquí abajo.`
        });
        setCurrentStep('add_hours_selection');
        break;
      case 'select_slot':
        addMessage({
          sender: 'bot',
          text: `Se han agregado las horas al ${DAYS[dayIndex]}. ¿Deseas hacer algo más para este día o continuar?`
        });
        setCurrentStep('edit_day');
        break;
      case 'remove_hours':
        addMessage({
          sender: 'bot',
          text: `Entendido, ¿qué bloque de horas del ${DAYS[dayIndex]} te gustaría quitar del horario anterior?`
        });
        setCurrentStep('remove_hours_selection');
        break;
      case 'removed_slot':
        addMessage({
          sender: 'bot',
          text: `Se ha eliminado el bloque del ${DAYS[dayIndex]}. ¿Deseas hacer algo más para este día o continuar?`
        });
        setCurrentStep('edit_day');
        break;
      case 'confirm_final':
        addMessage({
          sender: 'bot',
          text: '¡Muchas gracias! Tu disponibilidad ha sido registrada con éxito.'
        });
        addMessage({
          sender: 'bot',
          text: 'El equipo de coordinación académica utilizará esta información para armar los horarios. Te avisaremos pronto.'
        });
        setCurrentStep('complete');
        break;
      default:
        break;
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-wa-bg relative overflow-hidden">
      {/* Header */}
      <header className="bg-wa-header text-white p-4 flex items-center justify-between shadow-md z-10 shrink-0">
        <div className="flex items-center gap-2">
          <ArrowLeft className="w-6 h-6 cursor-pointer" />
          <div className="w-10 h-10 rounded-full bg-emerald-800 flex items-center justify-center overflow-hidden border border-white/20">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Teacher" alt="Avatar" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Availability Check</h1>
            <p className="text-xs text-white/80">Bot • En línea</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Video className="w-5 h-5 cursor-pointer hidden sm:block" />
          <Phone className="w-5 h-5 cursor-pointer hidden sm:block" />
          <MoreVertical className="w-5 h-5 cursor-pointer" />
        </div>
      </header>

      {/* Chat Area */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar pb-32"
      >
        <div className="flex justify-center">
            <span className="bg-white/90 backdrop-blur-sm text-gray-600 text-[10px] uppercase font-bold px-3 py-1 rounded-md shadow-sm border border-gray-200">Hoy</span>
        </div>

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
        </AnimatePresence>

        {/* Floating Summary Card (if in final summary step) */}
        {currentStep === 'final_summary' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-4 shadow-sm border border-wa-btn-border max-w-[85%]"
          >
            <div className="flex items-center gap-2 mb-3 border-b pb-2">
              <Calendar className="w-5 h-5 text-wa-header" />
              <h3 className="font-bold text-sm">Disponibilidad Confirmada</h3>
            </div>
            <div className="space-y-2">
              {DAYS.map(day => (
                <div key={day} className="flex justify-between text-xs">
                  <span className="font-semibold text-gray-700">{day}</span>
                  <span className={`${day === 'Viernes' ? 'text-gray-400' : 'bg-gray-100 px-2 rounded'} text-gray-600`}>
                    {day === 'Viernes' ? 'Libre' : '08:00 - 16:00'}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </main>

      {/* Action Controls / Quick Replies */}
      <div className="absolute bottom-20 left-0 w-full px-4 overflow-x-auto no-scrollbar pointer-events-none">
        <div className="flex gap-2 pb-2 pointer-events-auto">
          {getOptionsForStep(currentStep).map((opt) => (
            <motion.button
              key={opt.label}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleAction(opt)}
              className="shrink-0 bg-white border border-wa-primary text-wa-header rounded-full px-4 py-2 text-sm font-semibold shadow-sm hover:bg-wa-primary/10 transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              {opt.icon === 'check' && <Check className="w-4 h-4" />}
              {opt.icon === 'pencil' && <Pencil className="w-4 h-4" />}
              {opt.icon === 'plus' && <Plus className="w-4 h-4" />}
              {opt.icon === 'x' && <X className="w-4 h-4" />}
              {opt.label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Input Bar */}
      <footer className="bg-wa-bg p-2 flex items-center gap-2 border-t border-gray-200 shrink-0">
        <div className="flex-1 bg-white rounded-full flex items-center px-4 py-2 shadow-sm border border-gray-200">
          <Smile className="w-6 h-6 text-gray-400 cursor-pointer" />
          <input 
            className="flex-1 bg-transparent border-none focus:ring-0 px-2 py-1 text-sm disabled:cursor-not-allowed" 
            placeholder="Mensaje" 
            disabled 
          />
          <div className="flex gap-3 text-gray-400">
            <Paperclip className="w-5 h-5 cursor-pointer" />
            <Camera className="w-5 h-5 cursor-pointer" />
          </div>
        </div>
        <button className="w-12 h-12 rounded-full bg-wa-header text-white flex items-center justify-center shadow-md active:scale-95 transition-transform">
          <Mic className="w-6 h-6" />
        </button>
      </footer>
    </div>
  );
}

// --- Subcomponents ---

function MessageBubble({ message }: { message: Message }) {
  const isBot = message.sender === 'bot';
  
  return (
    <motion.div 
      initial={{ opacity: 0, x: isBot ? -20 : 20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      className={`flex w-full ${isBot ? 'justify-start' : 'justify-end'}`}
    >
      <div className={`
        relative p-2 px-3 rounded-xl shadow-[0_1px_1px_rgba(0,0,0,0.1)] max-w-[85%]
        ${isBot 
          ? 'bg-wa-bubble-in rounded-tl-none border-l-0' 
          : 'bg-wa-bubble-out rounded-tr-none border-r-0'}
      `}>
        <p className="text-sm text-gray-800 break-words pr-12">
            {message.text}
        </p>
        <div className="absolute bottom-1 right-2 flex items-center gap-1">
          <span className="text-[10px] text-gray-400">{message.timestamp}</span>
          {!isBot && <CheckCheck className="w-3 h-3 text-blue-500" />}
        </div>
      </div>
    </motion.div>
  );
}

// --- Step Utilities ---

function getOptionsForStep(step: string): ActionOption[] {
  switch (step) {
    case 'initial':
      return [
        { label: 'Confirmar disponibilidad completa', icon: 'check', nextStep: 'confirm_full' },
        { label: 'Revisar día a día', icon: 'pencil', nextStep: 'revisar_intro' },
      ];
    case 'summary_full':
      return [
        { label: 'Confirmar y finalizar', icon: 'check', nextStep: 'confirm_final' },
        { label: 'Revisar día a día', icon: 'pencil', nextStep: 'revisar_intro' },
      ];
    case 'revisar_intro':
      return [
        { label: 'Empezar', icon: 'check', nextStep: 'start_day_by_day' },
      ];
    case 'edit_day':
      return [
        { label: 'Mantener igual', icon: 'check', nextStep: 'keep_equal' },
        { label: 'Agregar horas', icon: 'plus', nextStep: 'add_hours' },
        { label: 'Quitar horas', icon: 'pencil', nextStep: 'remove_hours' },
        { label: 'No disponible', icon: 'x', nextStep: 'keep_equal' },
      ];
    case 'add_hours_selection':
      return [
        { label: '08:00 - 10:00', nextStep: 'select_slot' },
        { label: '16:00 - 18:00', nextStep: 'select_slot' },
        { label: 'Otro...', nextStep: 'select_slot' },
      ];
    case 'remove_hours_selection':
      return [
        { label: '08:00 - 12:00', nextStep: 'removed_slot' },
        { label: '14:00 - 16:00', nextStep: 'removed_slot' },
        { label: 'Atrás', nextStep: 'edit_day' },
      ];
    case 'final_summary':
      return [
        { label: 'Confirmar disponibilidad', icon: 'check', nextStep: 'confirm_final' },
        { label: 'Corregir algo', icon: 'pencil', nextStep: 'revisar_intro' },
      ];
    case 'complete':
      return [
        { label: 'Ver resumen', nextStep: 'final_summary' },
      ];
    default:
      return [];
  }
}
