import { useState, useEffect } from "react";
import { Calendar } from "lucide-react";
import { motion } from "framer-motion";

interface CountdownProps {
  targetDate: string;
  className?: string;
}

export function Countdown({ targetDate, className = "" }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const target = new Date(targetDate).getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div
      className={`bg-[#04111f]/80 backdrop-blur-xl border border-sky-400/25 rounded-2xl p-4 sm:p-5 relative overflow-hidden group w-full min-w-0 ${className}`}
    >
      <div className="absolute inset-0 bg-linear-to-br from-sky-500/12 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      <div className="relative z-10 flex flex-col gap-3">
        {/* En-tête compact sur une seule ligne fluide */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-sky-400/35 bg-sky-500/15">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping shrink-0" />
            <Calendar className="text-sky-300 shrink-0" size={12} />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sky-200 whitespace-nowrap">
              Départ dans
            </span>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/70 whitespace-nowrap">
            04 – 06 Déc. 2026
          </span>
        </div>

        {/* 4 compteurs équilibrés qui ne débordent jamais */}
        <div className="grid grid-cols-4 gap-2 sm:gap-2.5 w-full">
          {[
            { value: timeLeft.days, label: "Jours" },
            { value: timeLeft.hours, label: "Heures" },
            { value: timeLeft.minutes, label: "Min" },
            { value: timeLeft.seconds, label: "Sec" },
          ].map((unit) => (
            <div
              key={unit.label}
              className="min-w-0 rounded-xl bg-white/[0.07] border border-white/15 py-2.5 px-1.5 text-center shadow-inner"
            >
              <motion.div
                key={`${unit.label}-${unit.value}`}
                initial={{ opacity: 0.75, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display text-2xl sm:text-3xl font-black text-sky-300 leading-none tabular-nums"
              >
                {String(unit.value).padStart(2, "0")}
              </motion.div>
              <span className="mt-1.5 block text-[9px] font-extrabold uppercase tracking-wider text-white/75 truncate">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
