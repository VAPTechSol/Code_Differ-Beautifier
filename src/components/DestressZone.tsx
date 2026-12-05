import { useState, useEffect } from 'react';
import {
  Coffee,
  Smiley,
  Flame,
  Heart,
  Skull,
  Lightning
} from '@phosphor-icons/react';
import { AnimatedIcon } from './AnimatedIcons';

const PANIC_EXCUSES = [
  "It worked on my machine! 🤷‍♂️",
  "That was legacy code, I swear! 📜",
  "Solar flares must have corrupted the database. ☀️📡",
  "The intern pushed directly to main! 👶",
  "I was just following the Jira ticket specifications. 📋",
  "It's not a bug, it's an undocumented feature. 🦄",
  "StackOverflow was down for 5 minutes. 📉",
  "The API documentation lied to me. 📖🤥",
  "I forgot to save the file. 💾🤦‍♂️"
];

const COMBAT_ACTIONS = [
  { text: "Refactored nested loops!", dmg: 18, type: 'good' },
  { text: "Added unit tests!", dmg: 25, type: 'good' },
  { text: "Deleted dead code!", dmg: 15, type: 'good' },
  { text: "Read the docs carefully!", dmg: 30, type: 'good' },
  { text: "Copied code from ChatGPT (It has compilation errors!)", dmg: -10, type: 'bad' },
  { text: "Forgot a semicolon!", dmg: -15, type: 'bad' },
  { text: "Git merge conflict occurred!", dmg: -20, type: 'bad' },
  { text: "StackOverflow copy-paste did not compile!", dmg: -5, type: 'bad' }
];

export default function DestressZone() {
  // Panic Button State
  const [excuse, setExcuse] = useState("Click to generate excuse");
  const [isExcused, setIsExcused] = useState(false);
  const [excuseCount, setExcuseCount] = useState(0);

  // Bubble Wrap State
  const [bubbles, setBubbles] = useState<boolean[]>(Array(64).fill(true));
  const [popCount, setPopCount] = useState(0);
  const [poppingList, setPoppingList] = useState<{ id: string; index: number }[]>([]);

  // Web Audio API pop synthesizer sound
  const playPopSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      // Start high, sweep down fast
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {
      // AudioContext blocked or not supported
    }
  };

  // Spaghetti Incinerator State
  const [incineratedCode, setIncineratedCode] = useState('');
  const [isBurning, setIsBurning] = useState(false);
  const [burnComplete, setBurnComplete] = useState(false);

  // Bug Boss Battle State
  const [bossHp, setBossHp] = useState(100);
  const [bossMaxHp] = useState(100);
  const [battleLogs, setBattleLogs] = useState<string[]>(["A wild Legacy Spaghetti Code appeared!"]);
  const [bossStatus, setBossStatus] = useState<'normal' | 'hit' | 'healed' | 'dead'>('normal');

  // Productivity Clicker Game
  const [loc, setLoc] = useState(0);
  const [cps, setCps] = useState(0); // lines of code per second
  const [upgrades, setUpgrades] = useState([
    { name: "Mechanical Keyboard", cost: 15, cpsBonus: 1, count: 0, icon: "⌨️" },
    { name: "ChatGPT Co-pilot", cost: 80, cpsBonus: 5, count: 0, icon: "🤖" },
    { name: "Noise-Canceling Headphones", cost: 250, cpsBonus: 20, count: 0, icon: "🎧" },
    { name: "Emergency Espresso Drip", cost: 1000, cpsBonus: 100, count: 0, icon: "☕" }
  ]);

  // Support / Buy Coffee State
  const [coffeePurchases, setCoffeePurchases] = useState(0);
  const [boughtCoffeeMsg, setBoughtCoffeeMsg] = useState('');

  // Productivity Tick Effect
  useEffect(() => {
    if (cps > 0) {
      const interval = setInterval(() => {
        setLoc(prev => prev + cps);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [cps]);

  // Panic Button Handler
  const triggerPanic = () => {
    setIsExcused(true);
    const randomIdx = Math.floor(Math.random() * PANIC_EXCUSES.length);
    setExcuse(PANIC_EXCUSES[randomIdx]);
    setExcuseCount(prev => prev + 1);
    setTimeout(() => setIsExcused(false), 800);
  };

  // Bubble wrap handler
  const handlePop = (idx: number) => {
    if (bubbles[idx]) {
      const next = [...bubbles];
      next[idx] = false;
      setBubbles(next);
      setPopCount(prev => prev + 1);
      
      playPopSound();

      // Trigger visual burst
      const popId = Math.random().toString(36).substring(2, 9);
      setPoppingList(prev => [...prev, { id: popId, index: idx }]);
      setTimeout(() => {
        setPoppingList(prev => prev.filter(p => p.id !== popId));
      }, 400);
    }
  };

  const resetBubbles = () => {
    setBubbles(Array(64).fill(true));
    setPoppingList([]);
  };

  // Incinerator
  const startIncinerate = () => {
    if (!incineratedCode.trim()) return;
    setIsBurning(true);
    setTimeout(() => {
      setIsBurning(false);
      setIncineratedCode('');
      setBurnComplete(true);
      setTimeout(() => setBurnComplete(false), 2500);
    }, 1500);
  };

  // Bug Battler Action
  const performAttack = () => {
    if (bossHp <= 0) return;

    const action = COMBAT_ACTIONS[Math.floor(Math.random() * COMBAT_ACTIONS.length)];
    const damage = action.dmg;
    
    let newHp = bossHp - damage;
    if (newHp > bossMaxHp) newHp = bossMaxHp;
    if (newHp < 0) newHp = 0;

    setBossHp(newHp);

    let logMsg = "";
    if (damage > 0) {
      logMsg = `💥 ${action.text} Dealt ${damage} damage to Spaghetti Code.`;
      setBossStatus('hit');
      setTimeout(() => setBossStatus('normal'), 400);
    } else {
      logMsg = `⚠️ ${action.text} Healed Spaghetti Code for ${Math.abs(damage)} HP!`;
      setBossStatus('healed');
      setTimeout(() => setBossStatus('normal'), 400);
    }

    if (newHp <= 0) {
      logMsg = "🏆 Congratulations! You compiled Spaghetti Code into a clean codebase! The boss is DEAD!";
      setBossStatus('dead');
    }

    setBattleLogs(prev => [logMsg, ...prev.slice(0, 5)]);
  };

  const resetBoss = () => {
    setBossHp(bossMaxHp);
    setBossStatus('normal');
    setBattleLogs(["Spaghetti Code has respawned, uglier than before!"]);
  };

  // Clicker Action
  const manualClick = () => {
    setLoc(prev => prev + 1);
  };

  const buyUpgrade = (index: number) => {
    const upgrade = upgrades[index];
    if (loc >= upgrade.cost) {
      setLoc(prev => prev - upgrade.cost);
      
      const newUpgrades = [...upgrades];
      newUpgrades[index] = {
        ...upgrade,
        count: upgrade.count + 1,
        cost: Math.round(upgrade.cost * 1.35)
      };
      
      setUpgrades(newUpgrades);
      setCps(prev => prev + upgrade.cpsBonus);
    }
  };

  // Support
  const handleSupportCoffee = (qty: number, amount: number) => {
    setCoffeePurchases(prev => prev + qty);
    setBoughtCoffeeMsg(`Successfully fueled VAPTechSol team with ${qty} cup(s) of coffee ($${amount}). Thank you! ☕✨`);
    setTimeout(() => setBoughtCoffeeMsg(''), 4000);
  };

  return (
    <div className="animate-fade-in flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto pb-8 pr-1">
      {/* Intro Header */}
      <div className="card p-5 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 text-center md:text-left">
          <div className="w-10 h-10 bg-[#ff6b00]/10 border border-[#ff6b00]/20 rounded-xl text-[#ff6b00] flex items-center justify-center shrink-0">
            <AnimatedIcon icon={Smiley} size={20} weight="duotone" effect="bounce" />
          </div>
          <div>
            <h1 className="font-semibold text-base tracking-tight text-zinc-900 dark:text-white">
              Developer Destress Zone
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 max-w-xl">
              Take a micro-break between diffs: pop bubbles, battle legacy spaghetti code, or click to build a coding empire.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium bg-zinc-50 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-200 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-white/[0.08] shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Status: Calm &amp; Focused</span>
        </div>
      </div>

      {/* Main Grid Workspaces */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. THE PANIC BUTTON */}
        <div className="card overflow-hidden flex flex-col p-0">
          <div className="h-10 px-4 dark-terminal-header text-xs font-medium flex items-center gap-2">
            <Lightning size={13} weight="duotone" className="text-[#ff6b00]" />
            <span>Excuse Generator</span>
          </div>
          
          <div className="p-5 flex flex-col items-center justify-center gap-4 flex-1 text-center">
            <button
              onClick={triggerPanic}
              className={`h-24 w-24 rounded-full border border-red-700/40 font-semibold text-xs uppercase tracking-wider transition-all duration-150 flex items-center justify-center cursor-pointer shadow-lg ${
                isExcused 
                  ? 'bg-red-700 scale-95 text-zinc-200 shadow-inner' 
                  : 'bg-gradient-to-b from-red-500 to-red-600 hover:from-red-500 hover:to-red-700 text-white active:scale-95'
              }`}
            >
              <span>Panic!</span>
            </button>

            <div className={`p-3.5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] rounded-xl w-full min-h-[64px] flex items-center justify-center text-xs font-medium leading-relaxed ${isExcused ? 'text-red-500 border-red-500/30' : 'text-zinc-700 dark:text-zinc-200'}`}>
              &ldquo;{excuse}&rdquo;
            </div>

            <span className="text-[11px] font-mono text-zinc-400">
              Triggered {excuseCount} {excuseCount === 1 ? 'time' : 'times'}
            </span>
          </div>
        </div>

        {/* 2. BUG BOSS BATTLER */}
        <div className="card overflow-hidden flex flex-col p-0">
          <div className="h-10 px-4 dark-terminal-header text-xs font-medium flex items-center gap-2">
            <Skull size={13} weight="duotone" className="text-[#ff6b00]" />
            <span>Legacy Bug Battler</span>
          </div>

          <div className="p-4 flex flex-col gap-3.5 flex-1">
            <div className={`p-3.5 border rounded-xl flex items-center justify-between transition-all duration-200 ${
              bossStatus === 'hit' 
                ? 'bg-red-500/10 border-red-500/40' 
                : bossStatus === 'healed'
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : bossStatus === 'dead'
                ? 'bg-zinc-100 dark:bg-white/[0.03] border-zinc-200 dark:border-white/[0.08] opacity-75'
                : 'bg-zinc-50 dark:bg-white/[0.03] border-zinc-200 dark:border-white/[0.08]'
            }`}>
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-lg border ${bossHp <= 0 ? 'bg-zinc-200 dark:bg-zinc-800 border-transparent text-zinc-400' : 'bg-[#ff6b00]/10 border-[#ff6b00]/20 text-[#ff6b00]'}`}>
                  <Skull size={18} weight="duotone" />
                </div>
                <div>
                  <span className={`text-xs font-semibold block ${bossHp <= 0 ? 'text-zinc-500 line-through' : 'text-zinc-900 dark:text-zinc-100'}`}>
                    {bossHp <= 0 ? 'Clean Codebase' : 'Legacy Spaghetti'}
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    Boss Encounter
                  </span>
                </div>
              </div>

              <div className="text-right flex flex-col gap-1">
                <span className="text-[11px] font-mono font-semibold text-[#ff6b00]">
                  {bossHp} / {bossMaxHp} HP
                </span>
                <div className="w-24 bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#ff6b00] h-full transition-all duration-300"
                    style={{ width: `${(bossHp / bossMaxHp) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              {bossHp > 0 ? (
                <button
                  onClick={performAttack}
                  className="btn-primary h-8 flex-1 text-xs"
                >
                  Refactor &amp; Attack
                </button>
              ) : (
                <button
                  onClick={resetBoss}
                  className="btn-secondary h-8 flex-1 text-xs"
                >
                  Respawn Boss
                </button>
              )}
            </div>

            <div className="flex-1 bg-zinc-950 text-zinc-300 p-3 rounded-xl border border-zinc-800 font-mono text-[11px] flex flex-col gap-1.5 overflow-y-auto max-h-[115px] leading-relaxed">
              {battleLogs.map((log, idx) => (
                <div key={idx} className={idx === 0 ? 'text-white font-medium' : 'text-zinc-500'}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. PRODUCTIVITY CLICKER */}
        <div className="card overflow-hidden flex flex-col p-0">
          <div className="h-10 px-4 dark-terminal-header text-xs font-medium flex items-center gap-2">
            <Coffee size={13} weight="duotone" className="text-[#ff6b00]" />
            <span>Productivity Clicker</span>
          </div>

          <div className="p-4 flex flex-col gap-3.5 flex-1 justify-between">
            <div className="flex items-center justify-between border-b border-zinc-200/80 dark:border-white/[0.07] pb-2.5">
              <div className="flex flex-col">
                <span className="text-[11px] text-zinc-400">Lines of Code</span>
                <span className="text-lg font-mono font-bold text-[#ff6b00]">{loc} LOC</span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[11px] text-zinc-400">Auto Speed</span>
                <span className="text-sm font-mono font-semibold text-zinc-800 dark:text-zinc-100">{cps} LOC/s</span>
              </div>
            </div>

            <button
              onClick={manualClick}
              className="btn-primary py-2.5 px-4 text-xs w-full"
            >
              <Coffee size={14} />
              <span>Write Code (+1 LOC)</span>
            </button>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium text-zinc-400">Upgrades</span>
              <div className="flex flex-col gap-1.5 max-h-[135px] overflow-y-auto">
                {upgrades.map((upg, idx) => {
                  const canBuy = loc >= upg.cost;
                  return (
                    <button
                      key={idx}
                      onClick={() => buyUpgrade(idx)}
                      disabled={!canBuy}
                      className={`flex items-center justify-between p-2 px-2.5 border rounded-lg text-left transition-all ${
                        canBuy 
                          ? 'border-zinc-200 dark:border-white/[0.1] hover:border-[#ff6b00]/50 bg-zinc-50/50 dark:bg-white/[0.02] cursor-pointer' 
                          : 'border-zinc-200/60 dark:border-white/[0.05] opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs">{upg.icon}</span>
                        <div>
                          <span className="text-xs font-medium block text-zinc-800 dark:text-zinc-200">{upg.name}</span>
                          <span className="text-[10px] font-mono text-zinc-400">+{upg.cpsBonus} LOC/s ({upg.count})</span>
                        </div>
                      </div>
                      <span className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-md ${canBuy ? 'bg-[#ff6b00]/10 text-[#ff6b00]' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}>
                        {upg.cost}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 4. HIGH-FIDELITY BUBBLE WRAP */}
        <div className="card overflow-hidden flex flex-col p-0">
          <div className="h-10 px-4 dark-terminal-header text-xs font-medium flex items-center gap-2">
            <Smiley size={13} weight="duotone" className="text-[#ff6b00]" />
            <span>Bubble Wrap</span>
          </div>

          <div className="p-4 flex flex-col gap-3 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">Popped: <strong className="font-mono text-zinc-900 dark:text-zinc-100">{popCount}</strong></span>
              <button 
                onClick={resetBubbles}
                className="btn-secondary h-7 px-2.5 text-[11px]"
              >
                Reset Sheet
              </button>
            </div>

            <style dangerouslySetInnerHTML={{__html: `
              @keyframes bubble-burst-ring {
                0% { transform: scale(0.7); opacity: 1; border-width: 2px; }
                100% { transform: scale(2.0); opacity: 0; border-width: 1px; }
              }
              @keyframes particle-n { 0% { transform: translate(-50%, -50%) translateY(0); opacity: 1; } 100% { transform: translate(-50%, -50%) translateY(-22px); opacity: 0; } }
              @keyframes particle-s { 0% { transform: translate(-50%, -50%) translateY(0); opacity: 1; } 100% { transform: translate(-50%, -50%) translateY(22px); opacity: 0; } }
              @keyframes particle-e { 0% { transform: translate(-50%, -50%) translateX(0); opacity: 1; } 100% { transform: translate(-50%, -50%) translateX(22px); opacity: 0; } }
              @keyframes particle-w { 0% { transform: translate(-50%, -50%) translateX(0); opacity: 1; } 100% { transform: translate(-50%, -50%) translateX(-22px); opacity: 0; } }
              .animate-burst-ring { animation: bubble-burst-ring 0.35s cubic-bezier(0.1, 0.8, 0.3, 1) forwards; }
              .animate-pt-n { animation: particle-n 0.35s ease-out forwards; }
              .animate-pt-s { animation: particle-s 0.35s ease-out forwards; }
              .animate-pt-e { animation: particle-e 0.35s ease-out forwards; }
              .animate-pt-w { animation: particle-w 0.35s ease-out forwards; }
            `}} />

            <div className="grid grid-cols-8 gap-1.5 bg-zinc-100/80 dark:bg-white/[0.04] p-2.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] max-w-[270px] mx-auto">
              {bubbles.map((active, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePop(idx)}
                  className={`h-7 w-7 rounded-full font-bold text-[9px] flex items-center justify-center transition-all relative overflow-visible ${
                    active 
                      ? 'bg-gradient-to-br from-white to-zinc-100 dark:from-zinc-700 dark:to-zinc-800 border border-zinc-300 dark:border-zinc-600 shadow-xs active:scale-90 cursor-pointer hover:border-[#ff6b00]/60' 
                      : 'bg-zinc-200/70 dark:bg-zinc-800/60 text-zinc-400 dark:text-zinc-600 border border-transparent pointer-events-none scale-90'
                  }`}
                >
                  {active ? (
                    <>
                      <span className="absolute top-0.5 left-1 w-2 h-0.5 bg-white/80 rounded-full transform rotate-[-25deg] pointer-events-none" />
                      <span className="absolute inset-0.5 rounded-full border border-white/40 pointer-events-none" />
                    </>
                  ) : '×'}

                  {poppingList.filter(p => p.index === idx).map(p => (
                    <div key={p.id} className="absolute inset-0 pointer-events-none z-30 overflow-visible">
                      <span className="absolute inset-0 rounded-full border-2 border-[#ff6b00] animate-burst-ring" />
                      <span className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-[#ff6b00] rounded-full animate-pt-n" />
                      <span className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-[#ff6b00] rounded-full animate-pt-s" />
                      <span className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-[#ff6b00] rounded-full animate-pt-e" />
                      <span className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-[#ff6b00] rounded-full animate-pt-w" />
                    </div>
                  ))}
                </button>
              ))}
            </div>
            
            <span className="text-[11px] text-zinc-400 text-center">
              {popCount === bubbles.length 
                ? "All popped! Stress cleared." 
                : "Click bubbles to pop"}
            </span>
          </div>
        </div>

        {/* 5. CODE INCINERATOR */}
        <div className="card overflow-hidden flex flex-col p-0">
          <div className="h-10 px-4 dark-terminal-header text-xs font-medium flex items-center gap-2">
            <Flame size={13} weight="duotone" className="text-[#ff6b00]" />
            <span>Code Incinerator</span>
          </div>

          <div className="p-4 flex flex-col gap-3 flex-1">
            <div className="flex flex-col gap-1.5 flex-1">
              <span className="text-[11px] text-zinc-500">Paste frustrating legacy code to vaporize:</span>
              <textarea
                rows={4}
                value={incineratedCode}
                onChange={(e) => setIncineratedCode(e.target.value)}
                placeholder="SELECT * FROM legacy_table WHERE 1=1..."
                className="w-full flex-1 text-xs font-mono p-3 border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/50 dark:bg-white/[0.03] text-zinc-900 dark:text-zinc-100 rounded-xl focus:border-[#ff6b00] outline-none resize-none"
                disabled={isBurning}
              />
            </div>

            <button
              onClick={startIncinerate}
              disabled={isBurning || !incineratedCode.trim()}
              className="btn-primary h-9 text-xs"
            >
              <Flame size={13} weight={isBurning ? 'fill' : 'duotone'} className={isBurning ? "animate-pulse" : ""} />
              <span>{isBurning ? 'Vaporizing...' : 'Incinerate Code'}</span>
            </button>

            {burnComplete && (
              <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium border border-emerald-500/25 rounded-lg text-center animate-success-pop">
                Code vaporized. Clean slate achieved.
              </div>
            )}
          </div>
        </div>

        {/* 6. SUPPORT CAFFEINE STATION */}
        <div className="card overflow-hidden flex flex-col p-0">
          <div className="h-10 px-4 dark-terminal-header text-xs font-medium flex items-center gap-2">
            <Coffee size={13} weight="duotone" className="text-[#ff6b00]" />
            <span>Support VAPTechSol</span>
          </div>

          <div className="p-4 flex flex-col gap-3.5 flex-1 justify-between">
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">Virtual Coffee Lounge</span>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Send a virtual espresso to celebrate a clean merge or bug-free release.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button 
                onClick={() => handleSupportCoffee(1, 5)}
                className="p-2.5 px-3 bg-zinc-50/70 dark:bg-white/[0.03] hover:border-[#ff6b00]/40 border border-zinc-200 dark:border-white/[0.08] rounded-xl flex items-center justify-between transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">☕</span>
                  <div className="text-left">
                    <span className="font-medium text-xs text-zinc-900 dark:text-zinc-100 block">1 Espresso</span>
                    <span className="text-[10px] text-[#ff6b00]">Fueled Debugging</span>
                  </div>
                </div>
                <span className="text-[11px] font-mono font-semibold bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 px-2 py-0.5 rounded-md border border-zinc-200 dark:border-white/[0.08]">$5</span>
              </button>
              
              <button 
                onClick={() => handleSupportCoffee(3, 15)}
                className="p-2.5 px-3 bg-zinc-50/70 dark:bg-white/[0.03] hover:border-[#ff6b00]/40 border border-zinc-200 dark:border-white/[0.08] rounded-xl flex items-center justify-between transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">☕☕</span>
                  <div className="text-left">
                    <span className="font-medium text-xs text-zinc-900 dark:text-zinc-100 block">3 Espressos</span>
                    <span className="text-[10px] text-[#ff6b00]">Squashed Bugs</span>
                  </div>
                </div>
                <span className="text-[11px] font-mono font-semibold bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 px-2 py-0.5 rounded-md border border-zinc-200 dark:border-white/[0.08]">$15</span>
              </button>
            </div>

            {boughtCoffeeMsg && (
              <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 text-xs font-medium border border-emerald-500/25 rounded-lg text-center animate-success-pop">
                {boughtCoffeeMsg}
              </div>
            )}

            <div className="text-center text-[11px] text-zinc-400">
              Virtual cups gifted: <strong className="font-mono text-zinc-700 dark:text-zinc-200">{coffeePurchases}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-zinc-400 flex items-center justify-center gap-1.5 py-2">
        <span>Made with</span>
        <Heart size={11} weight="fill" className="text-[#ff6b00]" />
        <span>for developers everywhere.</span>
      </div>
    </div>
  );
}
