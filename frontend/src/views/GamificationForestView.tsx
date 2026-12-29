import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { TreePine, Sparkles, Award, MapPin, Printer, CheckCircle, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

export const GamificationForestView: React.FC = () => {
  const [forest, setForest] = useState<any | null>(null);
  const [rewards, setRewards] = useState<any | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [pledging, setPledging] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [f, r] = await Promise.all([
        api.getForest(),
        api.getRewardsOverview()
      ]);
      setForest(f);
      setRewards(r);
    } catch (err) {
      console.error('Error loading forest data:', err);
    }
  };

  const handleClaimDaily = async () => {
    setClaiming(true);
    try {
      const res = await api.claimDailyStreak();
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      alert(res.message || 'Streak updated! +20 Detox Coins credited.');
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error claiming daily streak');
    } finally {
      setClaiming(false);
    }
  };

  const handlePledgeTree = async () => {
    setPledging(true);
    try {
      const res = await api.pledgeTree('Green Earth Environmental Trust');
      confetti({ particleCount: 120, spread: 90 });
      alert(res.message || 'Real tree planted in your name via Partner NGO! Certificate generated.');
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error pledging tree');
    } finally {
      setPledging(false);
    }
  };

  return (
    <div className="w-full">
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: `url('/images/hero/hero-digital-detox.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-white">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
            <Sparkles className="h-4 w-4 text-[#E5B54A]" />
            <span>Offline Forest &amp; Real-World Habit Engineering</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white font-['Raleway'] max-w-3xl">
            Turn Your Screen-Free Hours Into a Flourishing Real-World Forest.
          </h1>
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal max-w-2xl">
            Every day you stay within your screen quota waters your in-app virtual tree. When you achieve a 30-day streak, our partner environmental NGO plants a real tree in your name with verified GPS coordinates.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={handleClaimDaily}
              disabled={claiming}
              className="flex items-center gap-2 rounded-2xl bg-[#1672B9] hover:bg-[#125ea0] px-6 py-3.5 text-xs font-bold text-white shadow-xl shadow-blue-900/40 transition cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-white" /> Claim Daily Streak &amp; Water Tree (+20 Coins)
            </button>
            <button
              onClick={handlePledgeTree}
              disabled={pledging}
              className="flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 hover:bg-white/20 px-6 py-3.5 text-xs font-bold text-white transition cursor-pointer"
            >
              <TreePine className="h-4 w-4 text-white" /> Convert 30-Day Streak to Real Tree
            </button>
          </div>
        </div>

        {/* Ambient Big Tree Illustration */}
        <div className="absolute right-6 -bottom-10 opacity-20 pointer-events-none text-[180px]">
          🌲
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Forest Growth Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl bg-white p-8 border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
          <div className="text-6xl animate-bounce">
            {forest?.currentTreeStage === 'MatureTree' ? '🌳' : forest?.currentTreeStage === 'Sapling' ? '🌲' : forest?.currentTreeStage === 'Sprout' ? '🌱' : '🌰'}
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Tree Growth Stage</span>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{forest?.currentTreeStage || 'Sapling'}</h3>
            <span className="text-xs text-slate-500">Growth: {forest?.currentTreeGrowthPercent || 65}%</span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#1672B9] to-cyan-500 rounded-full transition-all duration-500"
              style={{ width: `${forest?.currentTreeGrowthPercent || 65}%` }}
            />
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">In-App Virtual Forest</span>
            <div className="text-4xl font-black text-slate-900 mt-1">{forest?.healthyTreesCount || 2} <span className="text-base font-medium text-slate-400">Trees</span></div>
            <p className="text-xs text-slate-500 mt-2">
              Trees grown by consistently staying below your daily curfew. Each healthy tree represents 14+ days of mindful device balance.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#1672B9] bg-[#EAF3FC] p-3 rounded-xl border border-[#1672B9]/20">
            <CheckCircle className="h-4 w-4 text-[#1672B9]" /> Last watered: Today
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Detox Coin Economy</span>
            <div className="text-4xl font-black text-slate-900 mt-1">{rewards?.detoxCoins || 170} <span className="text-base font-medium text-slate-400">Coins</span></div>
            <p className="text-xs text-slate-500 mt-2">
              Earned by urge surfing, deep work sprints, and screen curfew adherence. Redeemable for real offline books, board games, and tree sponsorships.
            </p>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600 border-t border-slate-100 pt-3">
            <span>Lifetime Earned:</span>
            <span className="font-bold text-slate-900">{rewards?.lifetimeCoins || 370} Coins</span>
          </div>
        </div>
      </div>

      {/* Real-World Planted Trees Section */}
      <div className="rounded-3xl bg-white p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Your Real-World Planted Trees via Environmental Trust</h3>
            <p className="text-xs text-slate-500">Every tree planted in your name is geo-tagged and maintained by partner NGOs</p>
          </div>
          <span className="text-xs font-bold text-[#1672B9] flex items-center gap-1">
            <TreePine className="h-4 w-4 text-[#1672B9]" /> Social Impact Verified
          </span>
        </div>

        {forest?.realTreePledges && forest.realTreePledges.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {forest.realTreePledges.map((tree: any) => (
              <div key={tree.id} className="rounded-2xl p-5 border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-[#EAF3FC] px-2.5 py-0.5 text-[10px] font-bold text-[#1672B9]">
                    {tree.status}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{new Date(tree.pledgedDate).toLocaleDateString()}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">Planted via {tree.partnerNgoName}</h4>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                  <MapPin className="h-4 w-4 text-[#1672B9]" />
                  <span>GPS: {tree.treeCoordinates || '28.6139° N, 77.2090° E (Aravali Forest)'}</span>
                </div>
                <button
                  onClick={() => window.print()}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-[#1672B9]/30 bg-white py-2 text-xs font-bold text-[#1672B9] hover:bg-[#EAF3FC] transition cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 text-[#1672B9]" /> Print Tree Planting Certificate
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-slate-50 p-8 text-center border border-dashed border-slate-300 space-y-2">
            <TreePine className="mx-auto h-8 w-8 text-slate-400" />
            <p className="text-xs text-slate-500">Reach a 30-day streak or redeem 250 Detox Coins to plant your first real tree!</p>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};
