import { FC, useState, useEffect } from "react";
import pkg from "../../../package.json";

export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* HEADER */}
      <header className="flex items-center justify-center border-b border-white/10 py-3">
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
          <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
            Feed
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Casino
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Kids
          </button>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex flex-1 items-center justify-center px-2 py-3">
        <div className="relative aspect-[9/16] w-full max-w-md sm:max-w-lg md:max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(139,92,246,0.4)]">
          <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
            <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
              Reaction Tapper
            </span>
            <span className="text-[9px] opacity-70">#Web3Game</span>
          </div>

          <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
            <ReactionTapperSandbox />
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="flex h-5 items-center justify-center border-t border-white/10 px-2 text-[9px] text-slate-500">
        <span>Scrolly · v{pkg.version}</span>
      </footer>
    </div>
  );
};

// 🎮 Reaction Tapper Game
type EmojiType = "good" | "bad";

interface Emoji {
  id: string;
  symbol: string;
  type: EmojiType;
  x: number; // horizontal % position
  y: number; // vertical % position
}

const GOOD_EMOJIS = ["🍎","🍇","🍉","🍌","🍒"];
const BAD_EMOJIS = ["💣","💀","🤢","🔥"];

type GameScreen = "wallet" | "welcome" | "tutorial" | "ready" | "playing" | "gameover";

const ReactionTapperSandbox: FC = () => {
  const [screen, setScreen] = useState<GameScreen>("wallet");
  const [emojis, setEmojis] = useState<Emoji[]>([]);
  const [tokens, setTokens] = useState(0);
  const [comboMultiplier, setComboMultiplier] = useState(1);
  const [maxCombo, setMaxCombo] = useState(1);
  const [consecutiveHits, setConsecutiveHits] = useState(0);

  // 🔹 Spawn new emoji
  const spawnEmoji = (): Emoji => {
    const isGood = Math.random() < 0.7;
    const symbol = isGood
      ? GOOD_EMOJIS[Math.floor(Math.random() * GOOD_EMOJIS.length)]
      : BAD_EMOJIS[Math.floor(Math.random() * BAD_EMOJIS.length)];

    return {
      id: `${Date.now()}-${Math.random()}`,
      symbol,
      type: isGood ? "good" : "bad",
      x: Math.random() * 85, // adjust to prevent overflow
      y: 0,
    };
  };

  // 🔹 Game loop: spawn + move emojis
  useEffect(() => {
    if(screen !== "playing") return;

    const fallInterval = setInterval(() => {
      setEmojis(prev =>
        prev
          .map(e => ({ ...e, y: e.y + 2 })) // fall speed
          .filter(e => e.y <= 100) // remove if passed bottom
      );
    }, 50);

    const spawnInterval = setInterval(() => {
      setEmojis(prev => [...prev, spawnEmoji()]);
    }, 800);

    return () => {
      clearInterval(fallInterval);
      clearInterval(spawnInterval);
    };
  }, [screen]);

  // 🔹 Tap handler
  const handleTap = (emoji: Emoji) => {
    if(emoji.type === "good") {
      const newConsec = consecutiveHits + 1;
      setConsecutiveHits(newConsec);
      setComboMultiplier(newConsec > 1 ? newConsec : 1);
      setMaxCombo(prev => Math.max(prev, newConsec));
      setTokens(t => t + 10 * comboMultiplier);
    } else {
      setScreen("gameover");
    }

    setEmojis(prev => prev.filter(e => e.id !== emoji.id));
  };

  useEffect(() => {
    if(consecutiveHits === 0) return;
    const timer = setTimeout(() => setConsecutiveHits(0), 2000);
    return () => clearTimeout(timer);
  }, [consecutiveHits]);

  // 🔹 Screens
  if(screen === "wallet") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-8 text-center">
        <div className="text-8xl mb-6">🔗</div>
        <h1 className="text-5xl font-black mb-4 text-white">REACTION TAPPER</h1>
        <p className="text-sm mb-8 text-white/70">Connect wallet to play & earn tokens!</p>
        <button
          onClick={() => setScreen("welcome")}
          className="bg-white text-purple-600 px-10 py-4 rounded-full text-xl font-black shadow-2xl hover:scale-105 transition-transform"
        >
          🦊 CONNECT WALLET
        </button>
      </div>
    );
  }

  if(screen === "welcome") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-2xl p-6 text-center">
        <div className="text-7xl mb-4">👆</div>
        <h1 className="text-5xl font-black mb-3 text-white">REACTION TAPPER</h1>
        <p className="text-lg mb-4 text-white/90">Tap only the good emojis! Avoid the bad ones.</p>
        <button
          onClick={() => setScreen("tutorial")}
          className="bg-white text-purple-600 px-12 py-5 rounded-full text-2xl font-black shadow-2xl hover:scale-105 transition-transform"
        >
          CONTINUE
        </button>
      </div>
    );
  }

  if(screen === "tutorial") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-center">
        <div className="text-8xl mb-4">👍❌</div>
        <h1 className="text-4xl font-black mb-3 text-white">TUTORIAL</h1>
        <p className="text-white/90 mb-8">Tap the good emojis (👍) and avoid the bad ones (❌) to earn tokens!</p>
        <button
          onClick={() => setScreen("ready")}
          className="bg-white text-purple-600 px-16 py-6 rounded-full text-3xl font-black shadow-2xl hover:scale-105 transition-transform"
        >
          START GAME
        </button>
      </div>
    );
  }

  if(screen === "ready") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-center">
        <div className="text-8xl mb-6 animate-bounce">🚀</div>
        <h1 className="text-5xl font-black mb-3 text-white">READY?</h1>
        <p className="text-lg mb-8 text-white/90">Tap the good emojis as fast as you can!</p>
        <button
          onClick={() => setScreen("playing")}
          className="bg-white text-green-600 px-16 py-6 rounded-full text-3xl font-black shadow-2xl hover:scale-105 transition-transform animate-pulse"
        >
          LET'S GO! 🎮
        </button>
      </div>
    );
  }

  if(screen === "gameover") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-6 text-center">
        <div className="text-8xl mb-4">💀</div>
        <h1 className="text-4xl font-black mb-3 text-white">GAME OVER!</h1>
        <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 mb-6 w-full max-w-xs">
          <div className="text-6xl font-black text-yellow-300 mb-2">{tokens}</div>
          <div className="text-sm text-white/90 mb-4">Tokens Earned</div>
          <div className="flex justify-between text-white/80">
            <span>Max Combo:</span>
            <span className="font-bold">x{maxCombo}</span>
          </div>
        </div>
        <button
          onClick={() => {
            setScreen("ready");
            setTokens(0);
            setEmojis([]);
            setComboMultiplier(1);
            setMaxCombo(1);
            setConsecutiveHits(0);
          }}
          className="bg-white text-purple-600 px-12 py-5 rounded-full text-2xl font-black shadow-2xl hover:scale-105 transition-transform mb-4"
        >
          PLAY AGAIN
        </button>
      </div>
    );
  }

  // 🔹 PLAYING SCREEN
  return (
    <div className="w-full h-full relative flex flex-col bg-gradient-to-br from-purple-600 via-pink-500 to-blue-500 rounded-2xl p-3">
      <div className="flex justify-between mb-2 gap-2">
        <div className="bg-white/95 text-purple-600 px-3 py-1.5 rounded-full font-bold text-xs flex items-center gap-1">
          <span>💰</span>
          <span>{tokens}</span>
        </div>
        {comboMultiplier > 1 && (
          <div className="bg-yellow-400 text-black px-4 py-1 rounded-full font-black text-xs flex items-center">
            🔥 x{comboMultiplier}
          </div>
        )}
      </div>

      <div className="relative flex-1 w-full h-full border border-white/10 rounded-2xl overflow-hidden">
        {emojis.map(e => (
          <button
            key={e.id}
            onClick={() => handleTap(e)}
            className="absolute text-2xl w-10 h-10 flex items-center justify-center rounded-xl shadow-lg"
            style={{ left: `${e.x}%`, top: `${e.y}%` }}
          >
            {e.symbol}
          </button>
        ))}
      </div>
    </div>
  );
};
