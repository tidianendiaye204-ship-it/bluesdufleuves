import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PWAInstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSHelp, setShowIOSHelp] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const ua = window.navigator.userAgent;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const isIOSDevice = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
      setIsIOS(isIOSDevice);
    }
  }, []);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) {
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window.navigator as any).standalone === true) {
      return;
    }
    if (sessionStorage.getItem("pwa-prompt-dismissed") === "1") {
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setTimeout(() => setShowPrompt(true), 4000);
    };

    window.addEventListener(
      "beforeinstallprompt" as keyof WindowEventMap,
      handleBeforeInstallPrompt,
    );

    let fallbackTimer: NodeJS.Timeout;
    if (isIOS) {
      fallbackTimer = setTimeout(() => {
        setShowPrompt(true);
      }, 6000);
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt" as keyof WindowEventMap,
        handleBeforeInstallPrompt,
      );
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, [deferredPrompt, isIOS]);

  const dismissPrompt = () => {
    sessionStorage.setItem("pwa-prompt-dismissed", "1");
    setShowPrompt(false);
  };

  const handleInstallClick = async () => {
    if (isIOS && !deferredPrompt) {
      setShowIOSHelp((prev) => !prev);
      return;
    }

    if (!deferredPrompt) {
      dismissPrompt();
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ type: "spring", damping: 20, stiffness: 100 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-90 w-[90%] max-w-sm"
        >
          <div className="absolute -inset-1 bg-linear-to-r from-sky-400 via-primary to-cyan-400 rounded-3xl blur opacity-25 animate-pulse" />

          <div className="relative flex flex-col gap-3 p-4 rounded-3xl bg-[#04111f]/95 backdrop-blur-xl border border-sky-400/30 shadow-2xl overflow-hidden group">
            <div className="flex items-center gap-3.5">
              <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-sky-500/15 shrink-0 border border-sky-400/30">
                <Smartphone className="text-sky-400" size={22} />
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className="absolute -top-1 -right-1 w-4 h-4 bg-sky-400 rounded-full flex items-center justify-center border-2 border-[#04111f]"
                >
                  <Download size={8} className="text-[#04111f]" />
                </motion.div>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-white font-bold text-sm">Installer The Village</h4>
                <p className="text-white/65 text-xs mt-0.5 font-serif leading-tight">
                  Accès rapide depuis votre écran d&apos;accueil.
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={handleInstallClick}
                  className="bg-sky-500 hover:bg-sky-400 text-white text-xs font-black uppercase tracking-wider px-3.5 py-2 rounded-xl transition-all shadow-lg shadow-sky-500/25 active:scale-95 cursor-pointer"
                >
                  Obtenir
                </button>
                <button
                  onClick={dismissPrompt}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 text-white/60 hover:text-white transition-colors cursor-pointer"
                  aria-label="Fermer"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {showIOSHelp && (
              <p className="text-xs text-sky-200 bg-white/5 border border-white/10 rounded-xl p-2.5 leading-relaxed">
                Sur iPhone/iPad : appuyez sur le bouton <strong>Partager</strong> en bas de Safari,
                puis choisissez <strong>« Sur l&apos;écran d&apos;accueil »</strong>.
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
