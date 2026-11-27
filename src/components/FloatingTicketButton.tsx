import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Ticket, X, Calendar, ExternalLink, Sparkles } from "lucide-react";

export function FloatingTicketButton() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      {/* Bouton Flottant (Côté droit — masqué sur très petits écrans pour ne jamais gêner la lecture) */}
      <motion.button
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1, type: "spring", stiffness: 100 }}
        onClick={() => setShowModal(true)}
        className="hidden md:flex fixed top-1/2 right-0 -translate-y-1/2 z-40 group items-center cursor-pointer"
      >
        <div className="relative flex items-center justify-center w-11 h-32 bg-[#04111f]/90 backdrop-blur-md border border-r-0 border-sky-400/35 rounded-l-2xl shadow-xl hover:w-13 transition-all duration-300">
          <span className="absolute inset-0 bg-linear-to-b from-sky-400/20 to-primary/20 rounded-l-2xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="rotate-180" style={{ writingMode: "vertical-rl" }}>
            <span className="flex items-center gap-3 text-sky-300 text-xs font-black uppercase tracking-[0.2em]">
              <Ticket size={15} className="rotate-90 animate-pulse text-sky-400" />
              Réserver
            </span>
          </div>
        </div>
      </motion.button>

      {/* Modale de Billetterie Rapide */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              className="relative w-full max-w-md bg-[#04111f] text-white border border-sky-400/35 rounded-3xl p-7 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-linear-to-r from-primary via-sky-400 to-cyan-300" />

              <button
                onClick={() => setShowModal(false)}
                aria-label="Fermer la modale"
                className="absolute top-4 right-4 p-2 text-white/60 hover:text-white transition-colors rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-widest mb-4">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Billetterie Officielle
              </div>

              <h2 className="text-2xl sm:text-3xl font-display font-black uppercase tracking-tight mb-2">
                Vos Pass <span className="text-sky-400">2026</span>
              </h2>
              <p className="text-sm text-white/75 font-serif mb-6 leading-relaxed">
                Réservez dès maintenant votre place pour le grand concert au Théâtre National Daniel
                Sorano ou consultez les pass du festival à Podor et Ndioum.
              </p>

              <div className="space-y-3">
                {/* Sorano Live Box */}
                <div className="p-4 rounded-2xl bg-white/[0.06] border border-sky-400/30 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-sky-300 flex items-center gap-1">
                        <Sparkles size={11} /> En vente maintenant
                      </span>
                      <h4 className="font-display font-bold text-base mt-0.5">
                        Théâtre National Daniel Sorano
                      </h4>
                      <p className="text-xs text-white/70">
                        Vendredi 27 Nov 2026 · 21h00 · 10.000 / 20.000 FCFA
                      </p>
                    </div>
                  </div>
                  <a
                    href="https://events.in-tickets-sn.com/evenements/les-blues-du-fleuves"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowModal(false)}
                    className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-white py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-sky-500/25 transition-all"
                  >
                    <span>Acheter sur IN-TICKETS</span>
                    <ExternalLink size={14} />
                  </a>
                </div>

                {/* Podor & Ndioum Box */}
                <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                  <Calendar className="text-sky-400 shrink-0" size={22} />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm">18e Édition · Podor &amp; Ndioum</h4>
                    <p className="text-xs text-white/65">04 au 06 Décembre 2026 · Pass 3 Jours</p>
                  </div>
                </div>

                <Link
                  to="/billetterie"
                  onClick={() => setShowModal(false)}
                  className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors"
                >
                  <Ticket size={16} />
                  <span>Voir toute la Billetterie &amp; QR Code</span>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
