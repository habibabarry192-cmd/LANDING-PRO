import React from 'react';
import { useRestoPilot } from '../../context/RestoPilotContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function NotificationToast() {
  const { notification, dismissNotification } = useRestoPilot();

  if (!notification || !notification.message) return null;

  const isSuccess = notification.type === 'success';
  const isWarning = notification.type === 'warning';

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 animate-fadeIn max-w-[92vw]">
      <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border backdrop-blur-md transition-all ${
        isSuccess
          ? 'bg-mousse text-white border-mousse-light'
          : isWarning
          ? 'bg-amber-800 text-white border-amber-700'
          : 'bg-charbon text-creme border-white/15'
      }`}>
        {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
        {isWarning && <AlertCircle className="w-5 h-5 text-amber-300 flex-shrink-0" />}
        {!isSuccess && !isWarning && <Info className="w-5 h-5 text-argile flex-shrink-0" />}

        <span className="text-xs font-sans font-medium tracking-wide">{notification.message}</span>

        <button
          onClick={dismissNotification}
          className="ml-2 text-white/60 hover:text-white"
          aria-label="Fermer la notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
