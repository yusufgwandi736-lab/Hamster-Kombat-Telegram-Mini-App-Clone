
import React, { useState, useEffect, useRef } from 'react';
import './App.css';

import {
  dailyCipher,
  dailyCombo,
  dailyReward,
  dollarCoin,
  hamsterCoin,
} from './images';

import Info from './icons/Info';
import Settings from './icons/Settings';
import Mine from './icons/Mine';
import Friends from './icons/Friends';
import Coins from './icons/Coins';

const App: React.FC = () => {
  const levelNames = [
    'Bronze',
    'Silver',
    'Gold',
    'Platinum',
    'Diamond',
    'Epic',
    'Legendary',
    'Master',
    'GrandMaster',
    'Lord',
  ];

  const levelMinPoints = [
    0,
    5000,
    25000,
    100000,
    1000000,
    2000000,
    10000000,
    50000000,
    100000000,
    1000000000,
  ];

  const [levelIndex, setLevelIndex] = useState(0);
  const [points, setPoints] = useState(0);

  const [clicks, setClicks] = useState<
    { id: number; x: number; y: number }[]
  >([]);

  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const pointsToAdd = 1;
  const profitPerHour = 0;

  const [dailyRewardTimeLeft, setDailyRewardTimeLeft] = useState('');
  const [dailyCipherTimeLeft, setDailyCipherTimeLeft] = useState('');
  const [dailyComboTimeLeft, setDailyComboTimeLeft] = useState('');

  const calculateTimeLeft = (targetHour: number) => {
    const now = new Date();
    const target = new Date(now);

    target.setUTCHours(targetHour, 0, 0, 0);

    if (now.getUTCHours() >= targetHour) {
      target.setUTCDate(target.getUTCDate() + 1);
    }

    const diff = target.getTime() - now.getTime();

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(
      (diff % (1000 * 60 * 60)) / (1000 * 60)
    );

    return `${String(hours).padStart(2, '0')}:${String(
      minutes
    ).padStart(2, '0')}`;
  };

  useEffect(() => {
    const updateCountdowns = () => {
      setDailyRewardTimeLeft(calculateTimeLeft(0));
      setDailyCipherTimeLeft(calculateTimeLeft(19));
      setDailyComboTimeLeft(calculateTimeLeft(12));
    };

    updateCountdowns();

    const interval = setInterval(updateCountdowns, 60000);

    return () => clearInterval(interval);
  }, []);

  // Start both the dancing video and music.
  const startDance = () => {
    setHasStarted(true);
    setIsPlaying(true);

    if (videoRef.current) {
      videoRef.current.play().catch((error) => {
        console.error('Video playback failed:', error);
      });
    }

    if (audioRef.current) {
      audioRef.current.muted = isMuted;

      if (!isMuted) {
        audioRef.current.play().catch((error) => {
          console.error('Music playback failed:', error);
        });
      }
    }
  };

  // Pause or resume the music and dance together.
  const toggleMusic = () => {
    if (!hasStarted || !isPlaying) {
      startDance();
      return;
    }

    setIsPlaying(false);

    if (videoRef.current) {
      videoRef.current.pause();
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  // Handle coin tapping.
  const handleCardClick = (
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    card.style.transform =
      `perspective(1000px) rotateX(${-y / 10}deg) rotateY(${x / 10}deg)`;

    setTimeout(() => {
      card.style.transform = '';
    }, 100);

    setPoints((prevPoints) => prevPoints + pointsToAdd);

    setClicks((prevClicks) => [
      ...prevClicks,
      {
        id: Date.now() + Math.random(),
        x: e.pageX,
        y: e.pageY,
      },
    ]);

    // Start dancing and music on the first tap.
    if (!hasStarted || !isPlaying) {
      startDance();
    }
  };

  const handleAnimationEnd = (id: number) => {
    setClicks((prevClicks) =>
      prevClicks.filter((click) => click.id !== id)
    );
  };

  const calculateProgress = () => {
    if (levelIndex >= levelNames.length - 1) {
      return 100;
    }

    const currentLevelMin = levelMinPoints[levelIndex];
    const nextLevelMin = levelMinPoints[levelIndex + 1];

    const progress =
      ((points - currentLevelMin) /
        (nextLevelMin - currentLevelMin)) *
      100;

    return Math.min(progress, 100);
  };

  useEffect(() => {
    if (levelIndex >= levelNames.length - 1) return;

    const nextLevelMin = levelMinPoints[levelIndex + 1];

    if (points >= nextLevelMin) {
      setLevelIndex((prev) => prev + 1);
    }
  }, [points, levelIndex]);

  const formatProfitPerHour = (profit: number) => {
    if (profit >= 1000000000) {
      return `+${(profit / 1000000000).toFixed(2)}B`;
    }

    if (profit >= 1000000) {
      return `+${(profit / 1000000).toFixed(2)}M`;
    }

    if (profit >= 1000) {
      return `+${(profit / 1000).toFixed(2)}K`;
    }

    return `+${profit}`;
  };

  // Keep audio muted state synchronized.
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Clean up media when the game component is removed.
  useEffect(() => {
    return () => {
      videoRef.current?.pause();
      audioRef.current?.pause();
    };
  }, []);

  return (
    <div className="bg-black flex justify-center min-h-screen">
      <div className="w-full bg-black text-white h-screen font-bold flex flex-col max-w-xl overflow-hidden">

        {/* Header */}
        <div className="px-4 z-10">
          <div className="flex items-center space-x-2 pt-4">

            <div className="p-1 rounded-lg bg-[#1d2025]">
              <Coins size={24} className="text-[#f3ba2f]" />
            </div>

            <div>
              <p className="text-sm">YUSUF MUVI (CEO)</p>
              <p className="text-xs text-[#f3ba2f]">
                COIN MASTERS
              </p>
            </div>

            <button
              onClick={toggleMusic}
              className="ml-auto bg-[#272a2f] text-xs px-3 py-2 rounded-full border border-[#43433b] text-[#f3ba2f]"
            >
              {isPlaying ? '⏸ Pause' : '▶ Play Music'}
            </button>

          </div>

          {/* Level and profit */}
          <div className="flex items-center justify-between space-x-4 mt-3">

            <div className="flex items-center w-1/3">
              <div className="w-full">

                <div className="flex justify-between">
                  <p className="text-sm">
                    {levelNames[levelIndex]}
                  </p>

                  <p className="text-sm">
                    {levelIndex + 1}
                    <span className="text-[#95908a]">
                      {' '} / {levelNames.length}
                    </span>
                  </p>
                </div>

                <div className="flex items-center mt-1 border-2 border-[#43433b] rounded-full">
                  <div className="w-full h-2 bg-[#43433b]/[0.6] rounded-full">
                    <div
                      className="progress-gradient h-2 rounded-full"
                      style={{
                        width: `${calculateProgress()}%`,
                      }}
                    />
                  </div>
                </div>

              </div>
            </div>

            <div className="flex items-center w-2/3 border-2 border-[#43433b] rounded-full px-3 py-[2px] bg-[#43433b]/[0.6] max-w-64">

              <img
                src={dollarCoin}
                alt="Coin Masters Exchange"
                className="w-8 h-8"
              />

              <div className="h-[32px] w-[2px] bg-[#43433b] mx-2" />

              <div className="flex-1 text-center">
                <p className="text-xs text-[#85827d] font-medium">
                  Profit per hour
                </p>

                <div className="flex items-center justify-center space-x-1">
                  <img
                    src={dollarCoin}
                    alt="Coin"
                    className="w-[18px] h-[18px]"
                  />

                  <p className="text-sm">
                    {formatProfitPerHour(profitPerHour)}
                  </p>

                  <Info
                    size={20}
                    className="text-[#43433b]"
                  />
                </div>
              </div>

              <div className="h-[32px] w-[2px] bg-[#43433b] mx-2" />

              <Settings className="text-white" />

            </div>
          </div>
        </div>

        {/* Main game area */}
        <div className="flex-grow mt-4 bg-[#f3ba2f] rounded-t-[48px] relative top-glow z-0 min-h-0">

          <div className="absolute top-[2px] left-0 right-0 bottom-0 bg-[#1d2025] rounded-t-[46px] overflow-y-auto pb-24">

            {/* Daily rewards */}
            <div className="px-4 mt-6 flex justify-between gap-2">

              <div className="bg-[#272a2f] rounded-lg px-2 py-2 w-full relative">
                <div className="dot" />

                <img
                  src={dailyReward}
                  alt="Daily Reward"
                  className="mx-auto w-12 h-12"
                />

                <p className="text-[10px] text-center text-white mt-1">
                  Daily reward
                </p>

                <p className="text-[10px] font-medium text-center text-gray-400 mt-2">
                  {dailyRewardTimeLeft}
                </p>
              </div>

              <div className="bg-[#272a2f] rounded-lg px-2 py-2 w-full relative">
                <div className="dot" />

                <img
                  src={dailyCipher}
                  alt="Daily Cipher"
                  className="mx-auto w-12 h-12"
                />

                <p className="text-[10px] text-center text-white mt-1">
                  Daily cipher
                </p>

                <p className="text-[10px] font-medium text-center text-gray-400 mt-2">
                  {dailyCipherTimeLeft}
                </p>
              </div>

              <div className="bg-[#272a2f] rounded-lg px-2 py-2 w-full relative">
                <div className="dot" />

                <img
                  src={dailyCombo}
                  alt="Daily Combo"
                  className="mx-auto w-12 h-12"
                />

                <p className="text-[10px] text-center text-white mt-1">
                  Daily combo
                </p>

                <p className="text-[10px] font-medium text-center text-gray-400 mt-2">
                  {dailyComboTimeLeft}
                </p>
              </div>

            </div>

            {/* Coin balance */}
            <div className="px-4 mt-5 flex justify-center">
              <div className="px-4 py-2 flex items-center space-x-2">

                <img
                  src={dollarCoin}
                  alt="Coin"
                  className="w-10 h-10"
                />

                <p className="text-4xl text-white">
                  {points.toLocaleString()}
                </p>

              </div>
            </div>

            {/* Dancing cat */}
            <div className="px-4 mt-4 flex justify-center">

              <div
                className={`w-80 h-80 max-w-[85vw] max-h-[85vw] p-4 rounded-full circle-outer cursor-pointer select-none transition-shadow ${
                  isPlaying
                    ? 'shadow-[0_0_40px_rgba(243,186,47,0.85)]'
                    : ''
                }`}
                onClick={handleCardClick}
              >

                <div className="w-full h-full rounded-full circle-inner flex items-center justify-center overflow-hidden">

                  <video
                    ref={videoRef}
                    src="/cat-dance.mp4"
                    loop
                    muted
                    playsInline
                    preload="auto"
                    poster={undefined}
                    className="w-full h-full object-cover rounded-full pointer-events-none"
                  />

                </div>
              </div>
            </div>

            <p className="text-center text-xs text-gray-400 mt-4">
              {isPlaying
                ? 'Tap the dancing cat to collect coins!'
                : 'Tap the cat to start dancing and collect coins!'}
            </p>

          </div>
        </div>
      </div>

      {/* Background music */}
      <audio
        ref={audioRef}
        src="/dance-music.mp3"
        loop
        preload="auto"
      />

      {/* Bottom navigation */}
      <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-[calc(100%-2rem)] max-w-xl bg-[#272a2f] flex justify-around items-center z-50 rounded-3xl text-xs">

        <div className="text-center text-[#f3ba2f] w-1/5 bg-[#1c1f24] m-1 p-2 rounded-2xl">
          <img
            src={dollarCoin}
            alt="Exchange"
            className="w-8 h-8 mx-auto"
          />
          <p className="mt-1">Exchange</p>
        </div>

        <div className="text-center text-[#85827d] w-1/5 p-2">
          <Mine className="w-8 h-8 mx-auto" />
          <p className="mt-1">Mine</p>
        </div>

        <div className="text-center text-[#85827d] w-1/5 p-2">
          <Friends className="w-8 h-8 mx-auto" />
          <p className="mt-1">Friends</p>
        </div>

        <div className="text-center text-[#85827d] w-1/5 p-2">
          <Coins className="w-8 h-8 mx-auto" />
          <p className="mt-1">Earn</p>
        </div>

        <div className="text-center text-[#85827d] w-1/5 p-2">
          <img
            src={hamsterCoin}
            alt="Rewards"
            className="w-8 h-8 mx-auto"
          />
          <p className="mt-1">Rewards</p>
        </div>

      </div>

      {/* Floating coin rewards */}
      {clicks.map((click) => (
        <div
          key={click.id}
          className="absolute text-3xl font-bold opacity-0 text-white pointer-events-none z-[60]"
          style={{
            top: `${click.y - 42}px`,
            left: `${click.x - 20}px`,
            animation: 'float 1s ease-out',
          }}
          onAnimationEnd={() => handleAnimationEnd(click.id)}
        >
          +{pointsToAdd}
        </div>
      ))}

    </div>
  );
};

export default App;
