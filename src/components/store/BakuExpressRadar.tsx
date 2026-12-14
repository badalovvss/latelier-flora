'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Navigation,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Package,
  Truck,
  MapPin,
} from 'lucide-react';

interface BakuExpressRadarProps {
  orderStatus: string;
  deliveryAddress: string;
  deliveryDate: string;
  deliverySlot: string;
  createdAt?: string;
}

const ROUTE_NODES = [
  { id: 'atelier', label: "L'Atelier (Mərkəz)", x: 65, y: 175 },
  { id: '28may', label: '28 May / Sahil', x: 185, y: 145 },
  { id: 'ganjlik', label: 'Gənclik / Nərimanov', x: 310, y: 95 },
  { id: 'destination', label: 'Ağ Şəhər / Ünvan', x: 435, y: 65 },
];

export default function BakuExpressRadar({
  orderStatus,
  deliveryAddress,
  deliveryDate,
  deliverySlot,
}: BakuExpressRadarProps) {
  // Statusa görə marşrut irəliləyişi (0..1)
  const progressRatio =
    orderStatus === 'delivered'
      ? 1
      : orderStatus === 'on_the_way'
      ? 0.68
      : 0.22;

  // Canlı 90 dəqiqəlik gerisayım taymeri (saniyələrlə)
  const initialSeconds =
    orderStatus === 'delivered'
      ? 0
      : orderStatus === 'on_the_way'
      ? 24 * 60 + 45
      : 68 * 60 + 15;

  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (orderStatus === 'delivered' || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [orderStatus, secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedCountdown =
    orderStatus === 'delivered'
      ? '00:00'
      : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  // Kuryer mayakının marşrut üzərindəki koordinatları
  const courierPos =
    orderStatus === 'delivered'
      ? { x: 435, y: 65 }
      : orderStatus === 'on_the_way'
      ? { x: 310, y: 95 }
      : { x: 115, y: 162 };

  const steps = [
    {
      key: 'preparing',
      title: 'Atelyedə yığılır',
      desc: 'Təzə çiçəklər seçilir və su kapsuluna yerləşdirilir',
      icon: Package,
      done: true,
      active: orderStatus === 'preparing',
    },
    {
      key: 'on_the_way',
      title: 'VIP Kuryer yoldadır',
      desc: 'İqlim-nəzarətli avtomobillə Bakı marşrutu üzrə çatdırılma',
      icon: Truck,
      done: orderStatus === 'on_the_way' || orderStatus === 'delivered',
      active: orderStatus === 'on_the_way',
    },
    {
      key: 'delivered',
      title: 'Ünvana təhvil verildi',
      desc: 'Kompozisiya alıcıya təqdim olundu',
      icon: CheckCircle2,
      done: orderStatus === 'delivered',
      active: orderStatus === 'delivered',
    },
  ];

  return (
    <div className="rounded-[2rem] bg-[#09090B] text-white border border-white/10 p-5 sm:p-8 shadow-[0_28px_70px_-20px_rgba(9,9,11,0.5)] relative overflow-hidden space-y-6">
      {/* Arxa fon incə radar halələri */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-28 w-[340px] h-[340px] rounded-full bg-gradient-to-bl from-[#27272A]/70 via-transparent to-transparent blur-3xl"
      />

      {/* Yuxarı Başlıq və Canlı 90 Dəqiqə Taymeri */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#A1A1AA] font-semibold">
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            <span>Bakı Ekspress Kuryer Radarı</span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1">
            {orderStatus === 'delivered'
              ? 'Sifariş uğurla təhvil verildi'
              : orderStatus === 'on_the_way'
              ? 'Kuryer ünvana yaxınlaşır'
              : 'Atelyedə hazırlanır və kuryer təyin olunub'}
          </h3>
        </div>

        {/* Canlı Gerisayım Qutusu */}
        <div className="px-4 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center gap-3">
          <Clock className="w-4 h-4 text-white shrink-0" />
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#A1A1AA] block">
              {orderStatus === 'delivered' ? 'Status' : 'Təxmini qalan vaxt'}
            </span>
            <span className="font-mono text-lg sm:text-xl font-bold text-white">
              {orderStatus === 'delivered' ? 'Təhvil Verilib' : `${formattedCountdown} dəq`}
            </span>
          </div>
        </div>
      </div>

      {/* Mərkəzi Minimalist Bakı Radar Xəritəsi (SVG) */}
      <div className="relative z-10 rounded-2xl bg-[#111114] border border-white/10 p-4 sm:p-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A1A1AA] mb-3">
          <span className="inline-flex items-center gap-1.5">
            <Navigation className="w-3.5 h-3.5 text-white" />
            <span>Marşrut: Mərkəz Atelye → {deliveryAddress}</span>
          </span>
          <span className="font-mono text-white/80">
            {deliveryDate} • {deliverySlot}
          </span>
        </div>

        <div className="relative w-full h-[210px] sm:h-[240px]">
          <svg
            viewBox="0 0 500 230"
            className="w-full h-full overflow-visible"
            fill="none"
          >
            {/* Xəzər Sahil Xətti və Bakı Şəhər Konturu */}
            <path
              d="M0 198 Q140 190 250 175 T500 130 L500 230 L0 230 Z"
              fill="rgba(255,255,255,0.025)"
            />
            <path
              d="M0 198 Q140 190 250 175 T500 130"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text
              x="365"
              y="196"
              fill="rgba(161,161,170,0.45)"
              fontSize="9"
              letterSpacing="3"
            >
              XƏZƏR DƏNİZİ
            </text>

            {/* Şəhər Koordinator Toru */}
            <line x1="0" y1="65" x2="500" y2="65" stroke="rgba(255,255,255,0.04)" />
            <line x1="0" y1="130" x2="500" y2="130" stroke="rgba(255,255,255,0.04)" />
            <line x1="165" y1="0" x2="165" y2="230" stroke="rgba(255,255,255,0.04)" />
            <line x1="335" y1="0" x2="335" y2="230" stroke="rgba(255,255,255,0.04)" />

            {/* Tam Marşrut Xətti (Boz Fon) */}
            <path
              d="M65 175 C120 165, 150 155, 185 145 C235 130, 270 110, 310 95 C355 78, 395 72, 435 65"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Aktiv Keçilmiş Marşrut Xətti (Parlaq Ağ) */}
            <motion.path
              d="M65 175 C120 165, 150 155, 185 145 C235 130, 270 110, 310 95 C355 78, 395 72, 435 65"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: progressRatio }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />

            {/* Marşrut Dayanacaq Nöqtələri */}
            {ROUTE_NODES.map((node, idx) => {
              const reached =
                (idx === 0 && progressRatio >= 0.1) ||
                (idx === 1 && progressRatio >= 0.4) ||
                (idx === 2 && progressRatio >= 0.65) ||
                (idx === 3 && progressRatio >= 0.95);

              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={reached ? 5 : 4}
                    fill={reached ? '#FFFFFF' : '#27272A'}
                    stroke="rgba(255,255,255,0.5)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={node.x}
                    y={node.y - 12}
                    textAnchor="middle"
                    fill={reached ? '#FFFFFF' : '#71717A'}
                    fontSize="9.5"
                    fontWeight={reached ? '600' : '400'}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}

            {/* Canlı Radar Dalğaları və Kuryer Mayakı */}
            <g>
              <motion.circle
                cx={courierPos.x}
                cy={courierPos.y}
                r="18"
                stroke="#FFFFFF"
                strokeWidth="1"
                fill="rgba(255,255,255,0.08)"
                animate={{ r: [10, 28], opacity: [0.75, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
              />
              <motion.circle
                cx={courierPos.x}
                cy={courierPos.y}
                r="14"
                stroke="#FFFFFF"
                strokeWidth="1"
                fill="none"
                animate={{ r: [8, 22], opacity: [0.6, 0] }}
                transition={{
                  duration: 2.2,
                  delay: 0.7,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
              />
              <circle
                cx={courierPos.x}
                cy={courierPos.y}
                r="7"
                fill="#FFFFFF"
                stroke="#09090B"
                strokeWidth="2"
              />
            </g>
          </svg>
        </div>
      </div>

      {/* 3 Mərhələli Status Xətti */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.key}
              className={`p-4 rounded-2xl border transition-all ${
                step.active
                  ? 'bg-white text-[#09090B] border-white shadow-lg'
                  : step.done
                  ? 'bg-white/[0.08] text-white border-white/15'
                  : 'bg-white/[0.03] text-[#71717A] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon
                  className={`w-5 h-5 ${
                    step.active
                      ? 'text-[#09090B]'
                      : step.done
                      ? 'text-white'
                      : 'text-[#71717A]'
                  }`}
                />
                {step.active && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#09090B] text-white text-[10px] font-bold uppercase tracking-wider">
                    Aktiv
                  </span>
                )}
              </div>
              <p className="font-serif text-lg font-semibold">{step.title}</p>
              <p
                className={`text-xs mt-1 leading-relaxed ${
                  step.active ? 'text-[#52525B]' : 'text-[#A1A1AA]'
                }`}
              >
                {step.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Alt Çatdırılma Təhlükəsizlik Qeydi */}
      <div className="relative z-10 pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA]">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-white" />
          <span>Ünvan: {deliveryAddress}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-white" />
          <span>İqlim-nəzarətli VIP daşıma</span>
        </span>
      </div>
    </div>
  );
}