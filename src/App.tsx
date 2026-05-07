/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Bitcoin, 
  Zap, 
  TrendingUp, 
  Hexagon, 
  LayoutDashboard, 
  Network, 
  Compass, 
  Hammer, 
  LineChart, 
  Plus,
  Terminal,
  Pause,
  Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

interface MoverData {
  id: string;
  ticker: string;
  strategy: string;
  change: string;
  colorClass: string;
  icon: React.ReactNode;
  points: number[];
  isActive?: boolean;
  onToggle?: () => void;
}

interface OpportunityData {
  id: string;
  ticker: string;
  label: string;
  change: string;
  strength: string;
  type: 'Signal' | 'Alert';
  logo: string;
}

interface TradeStatus {
  wallet: {
    balance: number;
    btcAmount: number;
    orders: any[];
  };
  price: number;
  config: {
    isActive: boolean;
    symbol: string;
  };
  logs: string[];
}

// --- Components ---

const Sparkline = ({ points, color, height = 40 }: { points: number[], color: string, height?: number }) => {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min === 0 ? 1 : max - min;
  const width = 100;
  
  const pathData = points.map((p, i) => {
    const x = (i / (points.length - 1)) * width;
    const y = height - ((p - min) / range) * height;
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
      <motion.path
        d={pathData}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      />
      <defs>
        <linearGradient id={`grad-${color.replace('#','')}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={`${pathData} L ${width} ${height} L 0 ${height} Z`}
        fill={`url(#grad-${color.replace('#','')})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 0.5 }}
      />
    </svg>
  );
};

const MoverCard: React.FC<{ data: MoverData }> = ({ data }) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    className={`glass-card p-4 rounded-2xl flex flex-col justify-between border-l-2 ${data.colorClass} ${data.isActive ? 'ring-1 ring-neon-green/50' : ''}`}
  >
    <div>
      <div className="flex justify-between items-start mb-3">
        <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center border border-white/5 shadow-inner">
          {data.icon}
        </div>
        <span className="text-neon-green font-bold text-sm tracking-tighter">{data.change}</span>
      </div>
      <div className="mb-3">
        <h4 className="font-bold text-sm tracking-wide text-white">{data.ticker}</h4>
        <p className="text-zinc-500 text-[10px] uppercase tracking-tighter font-medium">{data.strategy}</p>
      </div>
      <div className="h-10 mb-4">
        <Sparkline points={data.points} color={data.ticker === 'BTC_GRID' ? '#00FF94' : data.ticker === 'TSLA_MOM' ? '#00E3FD' : data.ticker === 'AAPL_VOL' ? '#6366F1' : '#A855F7'} />
      </div>
    </div>
    <button 
      onClick={data.onToggle}
      className={`w-full py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
        data.isActive 
          ? 'bg-zinc-800 text-zinc-400 border border-zinc-700' 
          : 'bg-neon-green text-black hover:brightness-110 active:scale-95'
      }`}
    >
      {data.isActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
      {data.isActive ? 'Stop' : 'Apply'}
    </button>
  </motion.div>
);

const OpportunityRow: React.FC<{ data: OpportunityData }> = ({ data }) => (
  <div className="glass-card rounded-xl p-3 flex items-center justify-between border-white/5">
    <div className="flex items-center gap-3">
      <img src={data.logo} alt={data.ticker} className="w-6 h-6 rounded-md object-cover" referrerPolicy="no-referrer" />
      <div>
        <h5 className="text-white font-bold text-sm leading-none mb-1">{data.ticker}</h5>
        <div className="flex items-center gap-2">
          <span className="text-zinc-500 uppercase text-[8px] font-bold tracking-widest">{data.type}</span>
          <span className={`text-[10px] font-bold ${data.change.startsWith('+') ? 'text-neon-green' : 'text-red-400'}`}>
            {data.change}
          </span>
        </div>
      </div>
    </div>
    <div className="text-zinc-500 uppercase text-[8px] font-bold tracking-[0.2em] text-right">
      {data.strength.split(' ').map((word, i) => (
        <span key={i} className="block leading-tight">{word}</span>
      ))}
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [status, setStatus] = useState<TradeStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      setStatus(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const toggleGrid = async () => {
    try {
      const res = await fetch('/api/grid/toggle', { method: 'POST' });
      const data = await res.json();
      if (data.status === 'ok') {
        fetchStatus();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const movers: MoverData[] = [
    { 
      id: '1', ticker: 'BTC_GRID', strategy: 'Grid Strategy', change: status ? `$${status.price.toLocaleString()}` : '+8.2%', colorClass: 'border-neon-green/40', 
      icon: <Bitcoin className="text-orange-500 w-5 h-5" />, points: [35, 25, 30, 20, 25, 10, 15],
      isActive: status?.config.isActive,
      onToggle: toggleGrid
    },
    { 
      id: '2', ticker: 'TSLA_MOM', strategy: 'Scalper', change: '+14.5%', colorClass: 'border-neon-blue/40', 
      icon: <Zap className="text-blue-400 w-5 h-5" />, points: [38, 30, 35, 15, 20, 5] 
    },
    { 
      id: '3', ticker: 'AAPL_VOL', strategy: 'Volume Trend', change: '+5.4%', colorClass: 'border-neon-indigo/40', 
      icon: <TrendingUp className="text-indigo-400 w-5 h-5" />, points: [30, 10, 25, 5, 15] 
    },
    { 
      id: '4', ticker: 'MATIC_GRID', strategy: 'Grid Strategy', change: '+11.2%', colorClass: 'border-neon-purple/40', 
      icon: <Hexagon className="text-purple-400 w-5 h-5" />, points: [35, 35, 10, 20, 5] 
    },
  ];

  const opportunities: OpportunityData[] = [
    { 
      id: '1', ticker: 'NVDA', label: 'Signal', change: '+4.2%', strength: 'High Strength', type: 'Signal',
      logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBwa1VNUYuQMHndLHr37llGkwaZsmih7gZKvfNCO-KvQhaEbuOn-p4RywUtjvoC4aCPmIc7n4uPpERGxpeJTXKdMzXZBuMoR3LJpMOEsDlRH88Hddg5efG0sAenK30vuseKL0kFaIMpH0MADp8cnCirCtqQ9lJ1lu3OWsfAv4Trx1odEPcpTdyaxuoE98ujTGnxAmJEyb4F8Xc6AVRWe_5YLrd93XkSqswISBn2RYpYiMUaYSONti8T-edxZUmjj1CYqltRVKgwdSY'
    },
    { 
      id: '2', ticker: 'SOL', label: 'Alert', change: '-0.8%', strength: 'Trend Alert', type: 'Alert',
      logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCus8pLcJVqMilvpjwn8JTf_xvQ4oRd6EqxMUuaHFftYZ_Qh2D5rPkQqvkvM89UkxKw7JFx6Uv86iffxPcBoD9u9FA3EtmB4lB4e2GHzKBkCq9AJuwFQjYV04HVZHDoav0UcD4c0XbUsivf469O5XvcCZorj50OS2z-psG-U3YCT0Ln3em0jkuPg-s0vuKaZvkSvGQusgNgatWhkIQ70xqWYhTR3dzduJ2bF4y9_6Cm8FwhZI478awAGsj48aLEvIlIodRayFTXAyY'
    },
  ];

  return (
    <div className="flex flex-col min-h-screen pb-32">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-6 h-16 bg-dark-bg/80 backdrop-blur-md border-b border-white/5">
        <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10 shadow-lg">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCEDpfd21AqgE5SyTGpKozASMHH_jHr8QLYQt3HCZzb0HZptvPNY1KMrtgp4yusKej3GJvoC1UFm4Hk8oX7j5Q-J53GWiP0xMCzIR6tbpQydkVd71yOiXS5wMcFr5pg4MYKb-9UO6uj2MuFypnnRY3lTh6RFfSVE3YbCqyzJaR37LOy1de7GKFbl1F_5Z8WZgZBipzBTNBX5VAlv4QLlPKoRdIpfxzn7pzhDbpnehOrcuafa5Z25oaYXegYWmRatDSmtFJYSH1CMoU" 
            className="w-full h-full object-cover" 
            alt="User"
            referrerPolicy="no-referrer"
          />
        </div>
        <h1 className="text-xl font-black tracking-[0.2em] text-neon-green neon-text-glow font-sans uppercase">
          NEO_TRADE
        </h1>
        <button className="text-neon-green p-2 hover:bg-white/5 rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
        </button>
      </header>

      <main className="pt-24 px-6 space-y-8 max-w-md mx-auto w-full">
        {/* Balance Section */}
        <section className="glass-card rounded-2xl p-5 relative overflow-hidden neon-border">
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest mb-1">Total Balance</p>
                <h2 className="text-3xl font-black text-white tracking-tighter">
                  ${status ? status.wallet.balance.toLocaleString() : '42,580.42'}
                </h2>
              </div>
              <div className="bg-neon-green/10 px-2 py-1 rounded border border-neon-green/20">
                <span className="text-neon-green text-xs font-bold font-mono">+12.5%</span>
              </div>
            </div>
            
            <div className="h-16 w-full mb-4">
              <Sparkline points={[35, 25, 32, 15, 20, 10]} color="#00FF94" height={60} />
            </div>

            <div className="flex justify-between text-[8px] text-zinc-500 font-black uppercase tracking-widest opacity-60">
              <span>Active Assets: {status ? status.wallet.btcAmount.toFixed(4) : '14'} BTC</span>
              <span>Last Update: {status?.price ? 'Live' : '2m ago'}</span>
            </div>
          </div>
          {/* Faint Glow */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-neon-green/5 rounded-full blur-3xl" />
        </section>

        {/* Top Movers */}
        <section className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-sm font-black text-white tracking-tight uppercase flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-neon-green" />
              Top Movers
            </h3>
            <span className="text-neon-green text-[10px] font-bold uppercase tracking-widest cursor-pointer hover:underline underline-offset-4">View All</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {movers.map(mover => (
              <MoverCard key={mover.id} data={mover} />
            ))}
          </div>
        </section>

        {/* Terminal Logs */}
        <section className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-sm font-black text-white tracking-tight uppercase flex items-center gap-2">
              <Terminal className="w-4 h-4 text-neon-blue" />
              Activity Logs
            </h3>
          </div>
          <div className="glass-card rounded-xl p-4 h-40 overflow-y-auto font-mono text-[10px] flex flex-col gap-2 bg-black/40 border border-white/5">
             <AnimatePresence initial={false}>
               {status?.logs.length === 0 && <p className="text-zinc-600 italic">No activity yet...</p>}
               {status?.logs.map((log, i) => (
                 <motion.p 
                   initial={{ opacity: 0, x: -10 }}
                   animate={{ opacity: 1, x: 0 }}
                   key={i} 
                   className={`${log.includes('Started') ? 'text-neon-green' : log.includes('Stopped') ? 'text-zinc-500' : 'text-zinc-300'}`}
                 >
                   {log}
                 </motion.p>
               ))}
             </AnimatePresence>
          </div>
        </section>

        {/* Opportunities */}
        <section className="space-y-4">
          <h3 className="text-sm font-black text-white tracking-tight uppercase px-1">Opportunities</h3>
          <div className="flex flex-col gap-3">
            {opportunities.map(opp => (
              <OpportunityRow key={opp.id} data={opp} />
            ))}
          </div>
        </section>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-end px-4 pb-6 pt-3 bg-dark-bg/90 backdrop-blur-2xl border-t border-white/5 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <NavItem icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" active />
        <NavItem icon={<Network className="w-5 h-5" />} label="Logic" />
        <NavItem icon={<Compass className="w-5 h-5" />} label="Explore" />
        <NavItem icon={<Hammer className="w-5 h-5" />} label="Build" />
        <NavItem icon={<LineChart className="w-5 h-5" />} label="Stats" />
      </nav>

      {/* FAB */}
      <motion.button 
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-24 right-6 w-14 h-14 bg-neon-green text-black rounded-full shadow-[0_0_25px_rgba(0,255,148,0.5)] flex items-center justify-center z-50"
      >
        <Plus className="w-6 h-6 stroke-[3px]" />
      </motion.button>
    </div>
  );
}

const NavItem = ({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) => (
  <button className={`flex flex-col items-center gap-1.5 transition-all ${active ? 'text-neon-green' : 'text-zinc-500 hover:text-zinc-300'}`}>
    <div className={`${active ? 'neon-text-glow' : ''}`}>
      {icon}
    </div>
    <span className={`text-[8px] font-black uppercase tracking-[0.1em] ${active ? 'opacity-100' : 'opacity-60'}`}>
      {label}
    </span>
  </button>
);
