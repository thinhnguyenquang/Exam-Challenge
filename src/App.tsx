import { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { QuestionBankScreen } from './components/QuestionBankScreen';
import { QuizArena } from './components/QuizArena';
import { ResultScreen } from './components/ResultScreen';
import { SetupScreen } from './components/SetupScreen';
import { buildQuestionPool, shuffleArray } from './data/questions';
import {
  AppScreen,
  CategoryId,
  DIFFICULTY_CONFIG,
  Difficulty,
  LeaderboardEntry,
  Question,
  WrongQuestionRecord,
} from './types';
import { playTone } from './utils/sound';
import {
  clearLeaderboardData,
  getLeaderboardData,
  getUserPrefs,
  saveScoreToLeaderboard,
  saveUserPrefs,
} from './utils/storage';

export default function App() {
  const initialPrefs = getUserPrefs();

  const [screen, setScreen] = useState<AppScreen>('home');
  const [playerName, setPlayerName] = useState<string>(initialPrefs.playerName);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialPrefs.soundEnabled);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');

  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>(() =>
    getLeaderboardData(),
  );

  // Active Match State
  const [activePlayerName, setActivePlayerName] = useState<string>('Thí sinh 11');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const [maxTimeForCurrent, setMaxTimeForCurrent] = useState<number>(20);
  const [answered, setAnswered] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [lifeline5050, setLifeline5050] = useState<number>(2);
  const [lifelinePlus5, setLifelinePlus5] = useState<number>(2);
  const [wrongQuestions, setWrongQuestions] = useState<WrongQuestionRecord[]>([]);
  const [isRetryMode, setIsRetryMode] = useState<boolean>(false);
  const [lastEarnedPoints, setLastEarnedPoints] = useState<number>(0);
  const [lastSpeedBonus, setLastSpeedBonus] = useState<number>(0);
  const [lastComboBonus, setLastComboBonus] = useState<number>(0);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveUserPrefs({ playerName, soundEnabled: next });
      return next;
    });
  };

  const handlePlayerNameChange = (value: string) => {
    setPlayerName(value);
    saveUserPrefs({ playerName: value, soundEnabled });
  };

  const startGame = useCallback(
    (customQuestions?: Question[], categoryOverride?: CategoryId) => {
      const catToUse = categoryOverride ?? selectedCategory;
      if (categoryOverride) {
        setSelectedCategory(categoryOverride);
      }

      const pool = customQuestions ?? buildQuestionPool(catToUse, selectedDifficulty, questionCount);
      if (pool.length === 0) return;

      const diffTime = DIFFICULTY_CONFIG[selectedDifficulty].time;
      const resolvedName = playerName.trim() || 'Thí sinh 11';

      setActivePlayerName(resolvedName);
      setQuestions(pool);
      setCurrentIndex(0);
      setScore(0);
      setCorrectCount(0);
      setCombo(0);
      setMaxCombo(0);
      setTimeLeft(diffTime);
      setMaxTimeForCurrent(diffTime);
      setAnswered(false);
      setSelectedOption(null);
      setEliminatedOptions([]);
      setLifeline5050(2);
      setLifelinePlus5(2);
      setWrongQuestions([]);
      setIsRetryMode(Boolean(customQuestions));
      setLastEarnedPoints(0);
      setLastSpeedBonus(0);
      setLastComboBonus(0);
      setScreen('quiz');
    },
    [playerName, questionCount, selectedCategory, selectedDifficulty],
  );

  const currentQuestion = questions[currentIndex];

  const handleAnswer = useCallback(
    (choiceIndex: number) => {
      if (answered || !currentQuestion) return;
      setAnswered(true);
      setSelectedOption(choiceIndex);

      const isCorrect = choiceIndex === currentQuestion.answer;

      if (isCorrect) {
        playTone('correct', soundEnabled);
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        const mult = DIFFICULTY_CONFIG[selectedDifficulty].multiplier;
        const speedBonus = Math.max(0, timeLeft) * 5;
        const comboBonus = (nextCombo - 1) * 20;
        const earned = Math.round((100 + speedBonus + comboBonus) * mult);

        setCorrectCount((prev) => prev + 1);
        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setScore((prev) => prev + earned);
        setLastEarnedPoints(earned);
        setLastSpeedBonus(speedBonus);
        setLastComboBonus(comboBonus);
      } else {
        playTone('wrong', soundEnabled);
        setCombo(0);
        setLastEarnedPoints(0);
        setLastSpeedBonus(0);
        setLastComboBonus(0);
        setWrongQuestions((prev) => [
          ...prev,
          {
            questionObj: currentQuestion,
            userChoice:
              choiceIndex === -1
                ? 'Hết thời gian'
                : currentQuestion.options[choiceIndex] ?? 'Không xác định',
          },
        ]);
      }
    },
    [answered, combo, currentQuestion, maxCombo, selectedDifficulty, soundEnabled, timeLeft],
  );

  const finishMatch = useCallback(() => {
    playTone('finish', soundEnabled);
    setScreen('result');

    if (!isRetryMode && questions.length > 0) {
      const total = questions.length;
      const accuracy = Math.round((correctCount / total) * 100);
      const updated = saveScoreToLeaderboard({
        name: activePlayerName,
        category:
          selectedCategory === 'ALL' ? 'Mixed Final Challenge' : selectedCategory,
        difficulty: selectedDifficulty,
        correct: `${correctCount}/${total}`,
        accuracy,
        score,
        maxCombo,
        date: new Date().toLocaleDateString('vi-VN'),
      });
      setLeaderboardEntries(updated);
    }
  }, [
    activePlayerName,
    correctCount,
    isRetryMode,
    maxCombo,
    questions.length,
    score,
    selectedCategory,
    selectedDifficulty,
    soundEnabled,
  ]);

  const handleNextQuestion = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      const diffTime = DIFFICULTY_CONFIG[selectedDifficulty].time;
      setCurrentIndex((prev) => prev + 1);
      setAnswered(false);
      setSelectedOption(null);
      setEliminatedOptions([]);
      setTimeLeft(diffTime);
      setMaxTimeForCurrent(diffTime);
      setLastEarnedPoints(0);
      setLastSpeedBonus(0);
      setLastComboBonus(0);
    } else {
      finishMatch();
    }
  }, [currentIndex, finishMatch, questions.length, selectedDifficulty]);

  const handleUseFiftyFifty = () => {
    if (answered || lifeline5050 <= 0 || !currentQuestion || eliminatedOptions.length > 0) {
      return;
    }
    setLifeline5050((prev) => prev - 1);
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentQuestion.answer);
    const toHide = shuffleArray(wrongIndices).slice(0, 2);
    setEliminatedOptions(toHide);
  };

  const handleUseExtraTime = () => {
    if (answered || lifelinePlus5 <= 0) return;
    setLifelinePlus5((prev) => prev - 1);
    setTimeLeft((prev) => {
      const next = prev + 5;
      setMaxTimeForCurrent((currMax) => Math.max(currMax, next));
      return next;
    });
  };

  // Countdown timer
  useEffect(() => {
    if (screen !== 'quiz' || answered) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next <= 5 && next > 0) {
          playTone('tick', soundEnabled);
        }
        if (next <= 0) {
          window.clearInterval(timer);
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen, answered, soundEnabled]);

  // Trigger timeout answer cleanly when timeLeft hits 0
  useEffect(() => {
    if (screen === 'quiz' && !answered && timeLeft === 0) {
      handleAnswer(-1);
    }
  }, [screen, answered, timeLeft, handleAnswer]);

  // Keyboard shortcuts during active quiz
  useEffect(() => {
    if (screen !== 'quiz') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      const key = e.key.toUpperCase();
      const map: Record<string, number> = {
        '1': 0,
        A: 0,
        '2': 1,
        B: 1,
        '3': 2,
        C: 2,
        '4': 3,
        D: 3,
      };

      if (!answered && key in map) {
        const idx = map[key];
        if (!eliminatedOptions.includes(idx)) {
          handleAnswer(idx);
        }
      } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNextQuestion();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, answered, eliminatedOptions, handleAnswer, handleNextQuestion]);

  const handleRetryMistakes = () => {
    if (wrongQuestions.length === 0) return;
    startGame(wrongQuestions.map((w) => w.questionObj));
  };

  const handleClearLeaderboard = () => {
    clearLeaderboardData();
    setLeaderboardEntries([]);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (3 single-line nav links) — Zone 3 (1 primary action) */}
      <header className="w-full border-b border-slate-800/80 bg-[#0B0F1A]/90">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Exam Challenge
          </button>

          {/* Zone 2: Concise single-line text nav links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden sm:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                screen === 'home' || screen === 'quiz' || screen === 'result'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Đấu trường
            </button>
            <button
              type="button"
              onClick={() => setScreen('bank')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                screen === 'bank'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Ngân hàng đề
            </button>
            <button
              type="button"
              onClick={() => setScreen('leaderboard')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                screen === 'leaderboard'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Bảng xếp hạng
            </button>
          </nav>

          {/* Zone 3: Single primary utility action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 bg-[#131A2A] hover:border-slate-500 text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Secondary Nav Row (visible only on < sm) */}
        <nav
          aria-label="Điều hướng di động"
          className="sm:hidden flex items-center justify-center gap-6 px-4 pb-3 text-xs font-medium border-t border-slate-800/60 pt-2.5"
        >
          <button
            type="button"
            onClick={() => setScreen('home')}
            className={`whitespace-nowrap shrink-0 ${
              screen === 'home' || screen === 'quiz' || screen === 'result'
                ? 'text-amber-300 font-semibold'
                : 'text-slate-400'
            }`}
          >
            Đấu trường
          </button>
          <button
            type="button"
            onClick={() => setScreen('bank')}
            className={`whitespace-nowrap shrink-0 ${
              screen === 'bank' ? 'text-amber-300 font-semibold' : 'text-slate-400'
            }`}
          >
            Ngân hàng đề
          </button>
          <button
            type="button"
            onClick={() => setScreen('leaderboard')}
            className={`whitespace-nowrap shrink-0 ${
              screen === 'leaderboard' ? 'text-amber-300 font-semibold' : 'text-slate-400'
            }`}
          >
            Bảng xếp hạng
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {screen === 'home' && (
          <SetupScreen
            playerName={playerName}
            onPlayerNameChange={handlePlayerNameChange}
            questionCount={questionCount}
            onQuestionCountChange={setQuestionCount}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedDifficulty={selectedDifficulty}
            onSelectDifficulty={setSelectedDifficulty}
            onStartGame={() => startGame()}
          />
        )}

        {screen === 'quiz' && currentQuestion && (
          <QuizArena
            playerName={activePlayerName}
            question={currentQuestion}
            currentIndex={currentIndex}
            totalQuestions={questions.length}
            selectedDifficulty={selectedDifficulty}
            score={score}
            combo={combo}
            timeLeft={timeLeft}
            maxTimeForCurrent={maxTimeForCurrent}
            answered={answered}
            selectedOption={selectedOption}
            eliminatedOptions={eliminatedOptions}
            lifeline5050={lifeline5050}
            lifelinePlus5={lifelinePlus5}
            lastEarnedPoints={lastEarnedPoints}
            lastSpeedBonus={lastSpeedBonus}
            lastComboBonus={lastComboBonus}
            isRetryMode={isRetryMode}
            onSelectAnswer={handleAnswer}
            onUseFiftyFifty={handleUseFiftyFifty}
            onUseExtraTime={handleUseExtraTime}
            onNextQuestion={handleNextQuestion}
            onQuit={() => setScreen('home')}
          />
        )}

        {screen === 'result' && (
          <ResultScreen
            playerName={activePlayerName}
            score={score}
            correctCount={correctCount}
            totalQuestions={questions.length}
            maxCombo={maxCombo}
            wrongQuestions={wrongQuestions}
            isRetryMode={isRetryMode}
            onRetryMistakes={handleRetryMistakes}
            onPlayAgain={() => startGame()}
            onOpenLeaderboard={() => setScreen('leaderboard')}
            onReturnHome={() => setScreen('home')}
          />
        )}

        {screen === 'leaderboard' && (
          <LeaderboardScreen
            entries={leaderboardEntries}
            onClearHistory={handleClearLeaderboard}
            onReturnHome={() => setScreen('home')}
          />
        )}

        {screen === 'bank' && (
          <QuestionBankScreen
            onStartPracticeCategory={(cat) => startGame(undefined, cat)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="w-full border-t border-slate-800/70 py-5 px-4 text-center text-xs text-slate-500">
        Exam Challenge · Ôn tập Tiếng Anh Lớp 11 Cuối Kì 1 (Unit 1 – Unit 5)
      </footer>
    </div>
  );
}
