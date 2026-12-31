
import React, { useEffect, useRef, useState } from 'react';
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

type TabName = 'Exchange' | 'Mine' | 'Friends' | 'Earn' | 'Rewards';

type FloatingClick = {
  id: number;
  x: number;
  y: number;
};

const App: React.FC = () => {
  // LOADING SCREEN STATES
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStatus, setLoadingStatus] = useState(
    'Preparing Coin Masters...'
  );
  const [loadingError, setLoadingError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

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
  const [clicks, setClicks] = useState<FloatingClick[]>([]);
  const [isDancing, setIsDancing] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>('Exchange');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopDanceTimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const pointsToAdd = 1;
  const profitPerHour = 0;

  const [dailyRewardTimeLeft, setDailyRewardTimeLeft] = useState('');
  const [dailyCipherTimeLeft, setDailyCipherTimeLeft] = useState('');
  const [dailyComboTimeLeft, setDailyComboTimeLeft] = useState('');

  // COUNTDOWN CALCULATION
  const calculateTimeLeft = (targetHour: number) => {
    const now = new Date();
    const target = new Date(now);

    target.setUTCHours(targetHour, 0, 0, 0);

    if (now.getUTCHours() >= targetHour) {
      target.setUTCDate(target.getUTCDate() + 1);
    }

    const difference = target.getTime() - now.getTime();
    const hours = Math.floor(difference / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  };

  // DAILY COUNTDOWNS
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

  // GAME MEDIA CLEANUP
  useEffect(() => {
    return () => {
      if (stopDanceTimeout.current) {
        clearTimeout(stopDanceTimeout.current);
      }

      if (videoRef.current) {
        videoRef.current.pause();
      }

      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // LOADING SCREEN: LOAD REAL IMAGE ASSETS
  useEffect(() => {
    let cancelled = false;

    const assets = [
      dollarCoin,
      hamsterCoin,
      dailyCipher,
      dailyCombo,
      dailyReward,
      '/coin-masters-loading.gif',
    ];

    const loadImage = (src: string) =>
      new Promise<void>((resolve, reject) => {
        const img = new Image();

        img.onload = () => resolve();
        img.onerror = () => reject();

        img.src = src;

        if (img.complete && img.naturalWidth > 0) {
          resolve();
        }
      });

    const startLoading = async () => {
      setLoadingError(false);
      setLoadingProgress(0);
      setLoadingStatus('Preparing Coin Masters...');

      try {
        for (let i = 0; i < assets.length; i++) {
          await loadImage(assets[i]);

          if (cancelled) return;

          setLoadingProgress(
            Math.round(((i + 1) / assets.length) * 100)
          );

          setLoadingStatus(
            i === assets.length - 1
              ? 'Almost ready...'
              : 'Loading game assets...'
          );
        }

        if (cancelled) return;

        setLoadingStatus('Welcome to Coin Masters!');

        const telegram = (window as any).Telegram?.WebApp;

        telegram?.expand?.();
        telegram?.ready?.();

        setIsAppLoading(false);
      } catch {
        if (!cancelled) {
          setLoadingError(true);
          setLoadingStatus('Unable to load game assets.');
        }
      }
    };

    startLoading();

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  // STOP GAMEPLAY DANCE
  const stopDance = () => {
    setIsDancing(false);

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  // HANDLE GAME TAPS
  const handleCardClick = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();

    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;

    card.style.transform =
      `perspective(1000px) rotateX(${-y / 10}deg) rotateY(${x / 10}deg)`;

    setTimeout(() => {
      card.style.transform = '';
    }, 100);

    setPoints(previous => previous + pointsToAdd);

    setClicks(previous => [
      ...previous,
      {
        id: Date.now() + Math.random(),
        x: event.pageX,
        y: event.pageY,
      },
    ]);

    setIsDancing(true);

    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.currentTime = 0;

        videoRef.current.play().catch(() => {
          // Browser playback restrictions.
        });
      }
    }

    if (audioRef.current && !isMuted) {
      if (audioRef.current.paused) {
        audioRef.current.currentTime = 0;

        audioRef.current.play().catch(() => {});
      }
    }

    if (stopDanceTimeout.current) {
      clearTimeout(stopDanceTimeout.current);
    }

    stopDanceTimeout.current = setTimeout(() => {
      stopDance();
    }, 1500);
  };

  // MUSIC CONTROL
  const toggleMusic = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (audioRef.current) {
      audioRef.current.muted = nextMuted;

      if (nextMuted) {
        audioRef.current.pause();
      } else if (isDancing) {
        audioRef.current.play().catch(() => {});
      }
    }
  };

  // REMOVE FLOATING TAP NUMBERS
  const handleAnimationEnd = (id: number) => {
    setClicks(previous =>
      previous.filter(click => click.id !== id)
    );
  };

  // LEVEL PROGRESS
  const calculateProgress = () => {
    if (levelIndex >= levelNames.length - 1) {
      return 100;
    }

    const currentMinimum = levelMinPoints[levelIndex];
    const nextMinimum = levelMinPoints[levelIndex + 1];

    const progress =
      ((points - currentMinimum) /
        (nextMinimum - currentMinimum)) *
      100;

    return Math.max(0, Math.min(progress, 100));
  };

  // AUTOMATIC LEVEL UPDATE
  useEffect(() => {
    if (levelIndex < levelNames.length - 1) {
      const nextMinimum = levelMinPoints[levelIndex + 1];

      if (points >= nextMinimum) {
        setLevelIndex(previous =>
          Math.min(previous + 1, levelNames.length - 1)
        );
      }
    }
  }, [points, levelIndex]);

  // PROFIT DISPLAY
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

  // EXCHANGE TAB
  const renderExchange = () => (
    <>
      <div className="px-4 mt-6 flex justify-between gap-2">
        <div className="bg-[#272a2f] rounded-lg px-2 py-2 w-full relative">
          <div className="dot"></div>
          <img
            src={dailyReward}
            alt="Daily Reward"
            className="mx-auto w-12 h-12"
          />
          <p className="text-[10px] text-center mt-1">
            Daily reward
          </p>
          <p className="text-[10px] text-center text-gray-400 mt-2">
            {dailyRewardTimeLeft}
          </p>
        </div>

        <div className="bg-[#272a2f] rounded-lg px-2 py-2 w-full relative">
          <div className="dot"></div>
          <img
            src={dailyCipher}
            alt="Daily Cipher"
            className="mx-auto w-12 h-12"
          />
          <p className="text-[10px] text-center mt-1">
            Daily cipher
          </p>
          <p className="text-[10px] text-center text-gray-400 mt-2">
            {dailyCipherTimeLeft}
          </p>
        </div>

        <div className="bg-[#272a2f] rounded-lg px-2 py-2 w-full relative">
          <div className="dot"></div>
          <img
            src={dailyCombo}
            alt="Daily Combo"
            className="mx-auto w-12 h-12"
          />
          <p className="text-[10px] text-center mt-1">
            Daily combo
          </p>
          <p className="text-[10px] text-center text-gray-400 mt-2">
            {dailyComboTimeLeft}
          </p>
        </div>
      </div>

      <div className="px-4 mt-4 flex justify-center">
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

      <div className="px-4 mt-4 flex justify-center">
        <div
          className={`w-80 h-80 p-4 rounded-full circle-outer cursor-pointer select-none ${
            isDancing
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
              className="w-full h-full object-contain pointer-events-none"
            />
          </div>
        </div>
      </div>

      <audio
        ref={audioRef}
        src="/dance-music.mp3"
        loop
        preload="auto"
        muted={isMuted}
      />
    </>
  );

  // OTHER TABS
  const renderOtherTab = () => {
    const descriptions: Record<
      Exclude<TabName, 'Exchange'>,
      string
    > = {
      Mine: 'Explore upgrades and improve your Coin Masters game.',
      Friends: 'Your friends and referral features will appear here.',
      Earn: 'Complete available activities to earn game coins.',
      Rewards: 'Your daily rewards and achievements will appear here.',
    };

    if (activeTab === 'Exchange') {
      return renderExchange();
    }

    return (
      <div className="px-6 py-12 text-center">
        <div className="mx-auto mb-5 w-20 h-20 rounded-full bg-[#272a2f] flex items-center justify-center">
          {activeTab === 'Mine' && (
            <Mine className="w-12 h-12 text-[#f3ba2f]" />
          )}

          {activeTab === 'Friends' && (
            <Friends className="w-12 h-12 text-[#f3ba2f]" />
          )}

          {activeTab === 'Earn' && (
            <Coins className="w-12 h-12 text-[#f3ba2f]" />
          )}

          {activeTab === 'Rewards' && (
            <img
              src={hamsterCoin}
              alt="Rewards"
              className="w-12 h-12"
            />
          )}
        </div>

        <h2 className="text-2xl text-[#f3ba2f]">
          {activeTab}
        </h2>

        <p className="text-sm text-gray-400 mt-3">
          {descriptions[activeTab]}
        </p>

        <p className="text-sm mt-6">
          Your balance: {points.toLocaleString()} coins
        </p>
      </div>
    );
  };

  const tabs: TabName[] = [
    'Exchange',
    'Mine',
    'Friends',
    'Earn',
    'Rewards',
  ];

  // MAIN APP
  return (
    <div className="min-h-screen bg-black flex justify-center text-white">

      <div className="w-full max-w-xl bg-black min-h-screen font-bold flex flex-col pb-24">

        <div className="px-4 z-10">
          <div className="flex items-center space-x-2 pt-4">

            <div className="p-1 rounded-lg bg-[#1d2025]">
              <Coins
                size={24}
                className="text-[#f3ba2f]"
              />
            </div>

            <div>
              <p className="text-sm">YUSUF MUVI (CEO)</p>
              <p className="text-xs text-[#f3ba2f]">
                COIN MASTERS
              </p>
            </div>

            <button
              type="button"
              onClick={toggleMusic}
              className="ml-auto bg-[#272a2f] text-xs px-3 py-2 rounded-full border border-[#43433b] text-[#f3ba2f]"
            >
              {isMuted ? 'Music Off' : 'Music On'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 mt-3">
            <div className="flex-1">

              <div className="flex justify-between">
                <p className="text-sm">
                  {levelNames[levelIndex]}
                </p>

                <p className="text-sm">
                  {levelIndex + 1}
                  <span className="text-[#95908a]">
                    {' '}/ {levelNames.length}
                  </span>
                </p>
              </div>

              <div className="mt-2 border-2 border-[#43433b] rounded-full overflow-hidden">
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

            <div className="flex items-center border-2 border-[#43433b] rounded-full px-3 py-2 bg-[#43433b]/[0.6]">

              <img
                src={dollarCoin}
                alt="Coin"
                className="w-7 h-7"
              />

              <div className="ml-2">
                <p className="text-[10px] text-[#85827d]">
                  Profit per hour
                </p>

                <p className="text-sm">
                  {formatProfitPerHour(profitPerHour)}
                </p>
              </div>

              <div className="ml-2">
                <Info
                  size={18}
                  className="text-[#85827d]"
                />
              </div>

              <div className="ml-2">
                <Settings className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex-grow mt-4 bg-[#f3ba2f] rounded-t-[48px] relative top-glow">

          <div className="absolute inset-[2px_0_0] bg-[#1d2025] rounded-t-[46px] overflow-y-auto">
            {renderOtherTab()}
          </div>

        </div>
      </div>

      {/* BOTTOM NAVIGATION */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-xl bg-[#272a2f] flex justify-around items-center z-50 rounded-3xl text-xs">

        {tabs.map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`text-center w-1/5 m-1 p-2 rounded-2xl ${
              activeTab === tab
                ? 'bg-[#1c1f24] text-[#f3ba2f]'
                : 'text-[#85827d]'
            }`}
          >

            {tab === 'Exchange' && (
              <img
                src={dollarCoin}
                alt=""
                className="w-8 h-8 mx-auto"
              />
            )}

            {tab === 'Mine' && (
              <Mine className="w-8 h-8 mx-auto" />
            )}

            {tab === 'Friends' && (
              <Friends className="w-8 h-8 mx-auto" />
            )}

            {tab === 'Earn' && (
              <Coins className="w-8 h-8 mx-auto" />
            )}

            {tab === 'Rewards' && (
              <img
                src={hamsterCoin}
                alt=""
                className="w-8 h-8 mx-auto"
              />
            )}

            <p className="mt-1">{tab}</p>
          </button>
        ))}

      </div>

      {/* FLOATING TAP NUMBERS */}
      {activeTab === 'Exchange' &&
        clicks.map(click => (
          <div
            key={click.id}
            className="absolute text-4xl font-bold opacity-0 text-white pointer-events-none z-50"
            style={{
              top: `${click.y - 42}px`,
              left: `${click.x - 28}px`,
              animation: 'float 1s ease-out',
            }}
            onAnimationEnd={() =>
              handleAnimationEnd(click.id)
            }
          >
            +{pointsToAdd}
          </div>
        ))}

      {/* COIN MASTERS ANIMATED LOADING SCREEN */}
      {isAppLoading && (
        <div className="game-loader">

          <div className="loader-content">

            <div className="loader-crown">♛</div>

            <h1>COIN MASTERS</h1>

            <p className="loader-subtitle">
              YUSUF MUVI (CEO)
            </p>

            <div className="loader-mascot-stage">

              <div className="loader-ring loader-ring-one"></div>

              <div className="loader-ring loader-ring-two"></div>

              <img
                src="/coin-masters-loading.gif"
                alt="Coin Masters animated loading screen"
                className="loader-mascot"
              />

            </div>

            <div className="loader-progress-track">

              <div
                className="loader-progress-fill"
                style={{
                  width: `${loadingProgress}%`,
                }}
              />

            </div>

            <p className="loader-status">
              {loadingError
                ? 'Loading failed. Please retry.'
                : loadingStatus}
            </p>

            <p className="loader-percentage">
              {loadingProgress}%
            </p>

            {loadingError && (
              <button
                className="loader-retry"
                onClick={() =>
                  setLoadAttempt(value => value + 1)
                }
              >
                RETRY
              </button>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default App;
