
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

type TabName =
  | 'Exchange'
  | 'Games'
  | 'Mine'
  | 'Friends'
  | 'Earn'
  | 'Rewards';

type GameName =
  | 'Coin Runner'
  | 'Cat Empire Tycoon'
  | 'Rhythm Dance Battle'
  | 'Dress-Up & Style Shop';

type FloatingClick = {
  id: number;
  x: number;
  y: number;
};

const businesses = [
  { name: 'Fish Stand', cost: 50, reward: 10 },
  { name: 'Sneaker Shop', cost: 150, reward: 25 },
  { name: 'Music Studio', cost: 300, reward: 50 },
  { name: 'Gold Fish Restaurant', cost: 600, reward: 100 },
  { name: 'Luxury Mansion', cost: 1000, reward: 200 },
];

const accessories = [
  { name: 'Golden Cap', cost: 100 },
  { name: 'Gold Chain', cost: 200 },
  { name: 'Luxury Jacket', cost: 300 },
  { name: 'Golden Sneakers', cost: 400 },
  { name: 'Royal Crown', cost: 600 },
];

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
  const [clicks, setClicks] = useState<FloatingClick[]>([]);
  const [isDancing, setIsDancing] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>('Exchange');

  const [selectedGame, setSelectedGame] = useState<GameName | null>(null);
  const [gameMessage, setGameMessage] = useState('');

  const [runnerDistance, setRunnerDistance] = useState(0);
  const [runnerCoins, setRunnerCoins] = useState(0);

  const [ownedBusinesses, setOwnedBusinesses] = useState<string[]>([]);
  const [tycoonCoins, setTycoonCoins] = useState(0);

  const [rhythmScore, setRhythmScore] = useState(0);

  const [ownedAccessories, setOwnedAccessories] = useState<string[]>([]);
  const [selectedAccessory, setSelectedAccessory] = useState('Original Outfit');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopDanceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pointsToAdd = 1;
  const profitPerHour = 0;

  const [dailyRewardTimeLeft, setDailyRewardTimeLeft] = useState('');
  const [dailyCipherTimeLeft, setDailyCipherTimeLeft] = useState('');
  const [dailyComboTimeLeft, setDailyComboTimeLeft] = useState('');

  // TELEGRAM WEB APP
  useEffect(() => {
    const telegram = (window as any).Telegram?.WebApp;
    telegram?.expand?.();
    telegram?.ready?.();
  }, []);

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

  // PLAY THE SAME CAT ANIMATION
  const playCatAnimation = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }

    if (audioRef.current && !isMuted) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  // HANDLE MAIN GAME TAPS
  const handleCardClick = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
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
    playCatAnimation();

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

  // FLOATING TAP NUMBERS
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
        (nextMinimum - currentMinimum)) * 100;

    return Math.max(0, Math.min(progress, 100));
  };

  // LEVEL UPDATE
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

  // OPEN A GAME
  const openGame = (game: GameName) => {
    setSelectedGame(game);
    setGameMessage('');
  };

  // RETURN TO GAME HUB
  const backToGames = () => {
    setSelectedGame(null);
    setGameMessage('');
  };

  // RUNNER ACTIONS
  const runnerAction = (action: string) => {
    setRunnerDistance(previous => previous + 10);
    setRunnerCoins(previous => previous + 1);
    setPoints(previous => previous + 1);
    setGameMessage(`Nice ${action}! You collected 1 coin.`);
    playCatAnimation();
  };

  // TYCOON PURCHASE
  const buyBusiness = (business: typeof businesses[number]) => {
    if (ownedBusinesses.includes(business.name)) {
      setGameMessage('You already own this business.');
      return;
    }

    if (points < business.cost) {
      setGameMessage('Not enough coins. Play games to earn more!');
      return;
    }

    setPoints(previous => previous - business.cost);
    setOwnedBusinesses(previous => [...previous, business.name]);
    setGameMessage(`${business.name} purchased successfully!`);
  };

  // TYCOON MANUAL COLLECTION
  const collectTycoonCoins = () => {
    const reward = ownedBusinesses.reduce((total, name) => {
      const business = businesses.find(item => item.name === name);
      return total + (business?.reward || 0);
    }, 0);

    if (reward === 0) {
      setGameMessage('Buy a business first!');
      return;
    }

    setPoints(previous => previous + reward);
    setTycoonCoins(previous => previous + reward);
    setGameMessage(`Your businesses earned ${reward} coins!`);
  };

  // RHYTHM TAP
  const hitBeat = () => {
    setRhythmScore(previous => previous + 1);
    setPoints(previous => previous + 1);
    setGameMessage('Great beat! +1 coin');
    playCatAnimation();
  };

  // BUY ACCESSORY
  const buyAccessory = (accessory: typeof accessories[number]) => {
    if (ownedAccessories.includes(accessory.name)) {
      setSelectedAccessory(accessory.name);
      setGameMessage(`${accessory.name} selected!`);
      return;
    }

    if (points < accessory.cost) {
      setGameMessage('Not enough coins. Keep playing to earn more!');
      return;
    }

    setPoints(previous => previous - accessory.cost);
    setOwnedAccessories(previous => [...previous, accessory.name]);
    setSelectedAccessory(accessory.name);
    setGameMessage(`${accessory.name} unlocked!`);
  };

  // MAIN EXCHANGE SCREEN
  const renderExchange = () => (
    <>
      <div className="px-4 mt-6 flex justify-between gap-2">
        <div className="bg-[#272a2f] rounded-lg px-2 py-2 w-full relative">
          <div className="dot"></div>
          <img src={dailyReward} alt="Daily Reward" className="mx-auto w-12 h-12" />
          <p className="text-[10px] text-center mt-1">Daily reward</p>
          <p className="text-[10px] text-center text-gray-400 mt-2">
            {dailyRewardTimeLeft}
          </p>
        </div>

        <div className="bg-[#272a2f] rounded-lg px-2 py-2 w-full relative">
          <div className="dot"></div>
          <img src={dailyCipher} alt="Daily Cipher" className="mx-auto w-12 h-12" />
          <p className="text-[10px] text-center mt-1">Daily cipher</p>
          <p className="text-[10px] text-center text-gray-400 mt-2">
            {dailyCipherTimeLeft}
          </p>
        </div>

        <div className="bg-[#272a2f] rounded-lg px-2 py-2 w-full relative">
          <div className="dot"></div>
          <img src={dailyCombo} alt="Daily Combo" className="mx-auto w-12 h-12" />
          <p className="text-[10px] text-center mt-1">Daily combo</p>
          <p className="text-[10px] text-center text-gray-400 mt-2">
            {dailyComboTimeLeft}
          </p>
        </div>
      </div>

      <div className="px-4 mt-4 flex justify-center">
        <div className="px-4 py-2 flex items-center space-x-2">
          <img src={dollarCoin} alt="Coin" className="w-10 h-10" />
          <p className="text-4xl text-white">{points.toLocaleString()}</p>
        </div>
      </div>

      <div className="px-4 mt-4 flex justify-center">
        <div
          className="w-80 h-80 p-4 rounded-full circle-outer cursor-pointer select-none"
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

      <p className="text-center text-xs text-gray-400 mt-4">
        Tap your cat to collect coins!
      </p>
    </>
  );

  // GAME HUB
  const renderGameHub = () => {
    const gameCards: {
      name: GameName;
      emoji: string;
      description: string;
      tag: string;
    }[] = [
      {
        name: 'Coin Runner',
        emoji: '🏃',
        description: 'Run, jump and slide through the city.',
        tag: 'KING CAT DASH',
      },
      {
        name: 'Cat Empire Tycoon',
        emoji: '🏙️',
        description: 'Build your own cat business empire.',
        tag: 'BUILD YOUR EMPIRE',
      },
      {
        name: 'Rhythm Dance Battle',
        emoji: '🎵',
        description: 'Hit the beat and become a dance champion.',
        tag: 'FEEL THE MUSIC',
      },
      {
        name: 'Dress-Up & Style Shop',
        emoji: '👑',
        description: 'Unlock accessories for your cat.',
        tag: 'CREATE YOUR STYLE',
      },
    ];

    return (
      <div className="px-4 py-6">
        <div className="text-center mb-6">
          <p className="text-[#f3ba2f] text-2xl">MINI GAMES</p>
          <p className="text-gray-400 text-xs mt-2">
            Choose your next adventure!
          </p>
          <div className="flex justify-center items-center gap-2 mt-3">
            <img src={dollarCoin} alt="Coin" className="w-6 h-6" />
            <span className="text-white">{points.toLocaleString()} coins</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {gameCards.map(game => (
            <button
              key={game.name}
              type="button"
              onClick={() => openGame(game.name)}
              className="w-full text-left bg-[#272a2f] border border-[#514326] rounded-2xl p-4 active:scale-[0.98] transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-[#3a3020] flex items-center justify-center text-3xl">
                  {game.emoji}
                </div>

                <div className="flex-1">
                  <p className="text-[#f3ba2f] text-xs">{game.tag}</p>
                  <p className="text-white text-base mt-1">{game.name}</p>
                  <p className="text-gray-400 text-xs mt-1">
                    {game.description}
                  </p>
                </div>

                <span className="text-[#f3ba2f] text-xl">›</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  // SHARED GAME CHARACTER
  const renderGameCharacter = () => (
    <div className="w-40 h-40 mx-auto rounded-full border-4 border-[#f3ba2f] bg-[#272a2f] overflow-hidden flex items-center justify-center">
      <video
        src="/cat-dance.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="w-full h-full object-contain"
      />
    </div>
  );

  // COIN RUNNER
  const renderRunner = () => (
    <div className="px-4 py-5 text-center">
      <p className="text-[#f3ba2f] text-2xl">COIN RUNNER</p>
      <p className="text-xs text-gray-400 mt-1">KING CAT DASH</p>

      <div className="bg-[#272a2f] rounded-2xl p-4 mt-5">
        {renderGameCharacter()}

        <div className="mt-4 bg-black rounded-xl p-4">
          <p className="text-[#f3ba2f] text-xl">CITY RUN</p>
          <p className="text-sm text-gray-300 mt-2">
            Distance: {runnerDistance} m
          </p>
          <p className="text-sm text-gray-300 mt-1">
            Coins collected: {runnerCoins}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4">
          {['Jump', 'Run', 'Slide'].map(action => (
            <button
              key={action}
              type="button"
              onClick={() => runnerAction(action)}
              className="bg-[#f3ba2f] text-black rounded-xl py-4 text-sm active:scale-95"
            >
              {action === 'Jump' ? '⬆️' : action === 'Slide' ? '⬇️' : '🏃'}
              <p className="mt-1">{action}</p>
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setRunnerDistance(0);
          setRunnerCoins(0);
          setGameMessage('Your run has been reset.');
        }}
        className="mt-4 text-xs text-gray-400 underline"
      >
        Reset run
      </button>
    </div>
  );

  // CAT EMPIRE TYCOON
  const renderTycoon = () => (
    <div className="px-4 py-5 text-center">
      <p className="text-[#f3ba2f] text-2xl">CAT EMPIRE TYCOON</p>
      <p className="text-xs text-gray-400 mt-1">BUILD YOUR BUSINESS EMPIRE</p>

      <div className="bg-[#272a2f] rounded-2xl p-4 mt-5">
        {renderGameCharacter()}

        <p className="text-sm mt-4">
          Businesses owned: {ownedBusinesses.length}
        </p>

        <p className="text-xs text-gray-400 mt-1">
          Coins collected from businesses: {tycoonCoins}
        </p>

        <button
          type="button"
          onClick={collectTycoonCoins}
          className="w-full bg-[#f3ba2f] text-black rounded-xl py-3 mt-4"
        >
          Collect business coins
        </button>

        <div className="mt-5 text-left">
          <p className="text-[#f3ba2f] mb-3">BUILD YOUR EMPIRE</p>

          {businesses.map(business => {
            const owned = ownedBusinesses.includes(business.name);

            return (
              <div
                key={business.name}
                className="bg-black rounded-xl p-3 mb-2 flex items-center gap-2"
              >
                <div className="flex-1">
                  <p className="text-sm">{business.name}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Collection reward: {business.reward} coins
                  </p>
                  <p className="text-xs text-[#f3ba2f] mt-1">
                    Price: {business.cost} coins
                  </p>
                </div>

                <button
                  type="button"
                  disabled={owned}
                  onClick={() => buyBusiness(business)}
                  className={`rounded-lg px-3 py-2 text-xs ${
                    owned
                      ? 'bg-gray-600 text-white'
                      : 'bg-[#f3ba2f] text-black'
                  }`}
                >
                  {owned ? 'Owned' : 'Buy'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // RHYTHM DANCE BATTLE
  const renderRhythm = () => (
    <div className="px-4 py-5 text-center">
      <p className="text-[#f3ba2f] text-2xl">RHYTHM DANCE BATTLE</p>
      <p className="text-xs text-gray-400 mt-1">FEEL THE MUSIC</p>

      <div className="bg-[#272a2f] rounded-2xl p-4 mt-5">
        {renderGameCharacter()}

        <div className="bg-black rounded-xl p-4 mt-4">
          <p className="text-gray-400 text-xs">YOUR RHYTHM SCORE</p>
          <p className="text-[#f3ba2f] text-4xl mt-2">{rhythmScore}</p>
        </div>

        <p className="text-sm text-gray-300 mt-5">
          Tap the button to hit the beat!
        </p>

        <button
          type="button"
          onClick={hitBeat}
          className="w-full bg-[#f3ba2f] text-black text-lg rounded-2xl py-5 mt-4 active:scale-95"
        >
          🎵 HIT THE BEAT 🎵
        </button>

        <div className="grid grid-cols-3 gap-2 mt-4 text-xs">
          <div className="bg-black rounded-lg p-3">🎤 Bulldog</div>
          <div className="bg-black rounded-lg p-3">🎧 Penguin</div>
          <div className="bg-black rounded-lg p-3">🎸 Fox</div>
        </div>
      </div>
    </div>
  );

  // DRESS-UP SHOP
  const renderDressUp = () => (
    <div className="px-4 py-5 text-center">
      <p className="text-[#f3ba2f] text-2xl">DRESS-UP & STYLE SHOP</p>
      <p className="text-xs text-gray-400 mt-1">CREATE YOUR CAT'S STYLE</p>

      <div className="bg-[#272a2f] rounded-2xl p-4 mt-5">
        {renderGameCharacter()}

        <p className="text-[#f3ba2f] mt-4">CURRENT STYLE</p>
        <p className="text-sm mt-2">{s
