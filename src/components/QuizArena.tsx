import React from 'react';
import { ArrowRight, CheckCircle2, Clock, Flame, Scissors, XCircle } from 'lucide-react';
import { DIFFICULTY_CONFIG, Difficulty, Question } from '../types';

interface QuizArenaProps {
  playerName: string;
  question: Question;
  currentIndex: number;
  totalQuestions: number;
  selectedDifficulty: Difficulty;
  score: number;
  combo: number;
  timeLeft: number;
  maxTimeForCurrent: number;
  answered: boolean;
  selectedOption: number | null;
  eliminatedOptions: number[];
  lifeline5050: number;
  lifelinePlus5: number;
  lastEarnedPoints: number;
  lastSpeedBonus: number;
  lastComboBonus: number;
  isRetryMode: boolean;
  onSelectAnswer: (index: number) => void;
  onUseFiftyFifty: () => void;
  onUseExtraTime: () => void;
  onNextQuestion: () => void;
  onQuit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizArena: React.FC<QuizArenaProps> = ({
  playerName,
  question,
  currentIndex,
  totalQuestions,
  selectedDifficulty,
  score,
  combo,
  timeLeft,
  maxTimeForCurrent,
  answered,
  selectedOption,
  eliminatedOptions,
  lifeline5050,
  lifelinePlus5,
  lastEarnedPoints,
  lastSpeedBonus,
  lastComboBonus,
  isRetryMode,
  onSelectAnswer,
  onUseFiftyFifty,
  onUseExtraTime,
  onNextQuestion,
  onQuit,
}) => {
  const diffCfg = DIFFICULTY_CONFIG[selectedDifficulty];
  const timerPct = Math.max(0, Math.min(100, (timeLeft / Math.max(1, maxTimeForCurrent)) * 100));
  const isUrgent = timeLeft <= 5 && !answered;
  const isCorrect = selectedOption === question.answer;

  return (
    <div className="rounded-2xl bg-[#131A2A] border border-slate-800 p-5 sm:p-8 space-y-6">
      {/* Top Status Strip — Clean Unboxed Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono-num font-bold text-slate-100">
              Câu {currentIndex + 1} / {totalQuestions}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-300">{question.topic}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-amber-300">
              {diffCfg.label} (x{diffCfg.multiplier.toFixed(1)})
            </span>
            {isRetryMode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-rose-300 font-medium">Chế độ ôn câu sai</span>
              </>
            )}
          </div>
          <div className="text-xs text-slate-500">Thí sinh: {playerName}</div>
        </div>

        <div className="flex items-center gap-6">
          {combo >= 2 && (
            <div className="flex items-center gap-1.5 text-amber-400 font-mono-num text-sm font-bold">
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>Combo x{combo}</span>
            </div>
          )}

          <div className="text-right">
            <div className="text-xs text-slate-400">Điểm số</div>
            <div className="font-mono-num text-xl font-bold text-amber-300">{score}</div>
          </div>

          <div className="text-right min-w-[60px]">
            <div className="text-xs text-slate-400">Thời gian</div>
            <div
              className={`font-mono-num text-xl font-bold ${
                isUrgent ? 'timer-urgent text-rose-400' : 'text-emerald-400'
              }`}
            >
              {Math.max(0, timeLeft)}s
            </div>
          </div>
        </div>
      </div>

      {/* Countdown Bar */}
      <div className="w-full h-2 bg-[#0B0F1A] rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            timeLeft <= 5
              ? 'bg-rose-500'
              : timeLeft <= Math.ceil(maxTimeForCurrent * 0.45)
                ? 'bg-amber-400'
                : 'bg-emerald-500'
          }`}
          style={{ width: `${timerPct}%` }}
        />
      </div>

      {/* Question Prompt */}
      <div className="py-1">
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white leading-relaxed">
          {question.question}
        </h2>
      </div>

      {/* 4 Answer Choices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {question.options.map((optText, idx) => {
          const isEliminated = eliminatedOptions.includes(idx);
          const isThisCorrect = idx === question.answer;
          const isThisSelected = idx === selectedOption;

          let cardStyle =
            'border-slate-800 bg-[#0D1322] hover:border-indigo-400 hover:bg-indigo-500/10 text-slate-100 cursor-pointer';
          let letterStyle = 'bg-slate-800/90 border-slate-700 text-indigo-300';

          if (answered) {
            if (isThisCorrect) {
              cardStyle = 'border-emerald-500 bg-emerald-500/15 text-white cursor-default';
              letterStyle = 'bg-emerald-500 border-emerald-400 text-slate-950';
            } else if (isThisSelected && !isThisCorrect) {
              cardStyle = 'border-rose-500 bg-rose-500/15 text-rose-100 cursor-default';
              letterStyle = 'bg-rose-500 border-rose-400 text-white';
            } else {
              cardStyle = 'border-slate-800/60 bg-[#0B0F1A]/60 text-slate-500 cursor-default';
              letterStyle = 'bg-slate-900 border-slate-800 text-slate-600';
            }
          } else if (isEliminated) {
            cardStyle =
              'border-slate-800/40 bg-[#0B0F1A]/40 text-slate-600 opacity-35 line-through cursor-not-allowed';
            letterStyle = 'bg-slate-900 border-slate-800 text-slate-600';
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={answered || isEliminated}
              onClick={() => onSelectAnswer(idx)}
              className={`w-full text-left p-4 rounded-xl border transition-colors duration-150 flex items-start gap-3.5 min-h-[60px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${cardStyle}`}
            >
              <span
                className={`font-mono-num w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 transition-colors ${letterStyle}`}
              >
                {OPTION_LETTERS[idx]}
              </span>
              <span className="text-sm sm:text-base font-medium leading-snug flex-1">
                {optText}
              </span>
              {answered && isThisCorrect && (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              {answered && isThisSelected && !isThisCorrect && (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback & Explanation */}
      {answered && (
        <div
          className={`rounded-xl p-4 sm:p-5 border ${
            isCorrect
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-rose-500/40 bg-rose-500/10'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {isCorrect ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="space-y-1.5">
              <div
                className={`font-bold text-sm ${
                  isCorrect ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {isCorrect
                  ? `Chính xác! +${lastEarnedPoints} điểm (Tốc độ: +${lastSpeedBonus}, Combo: +${lastComboBonus})`
                  : selectedOption === null || selectedOption === -1
                    ? `Hết thời gian! Đáp án đúng là: ${OPTION_LETTERS[question.answer]}. ${question.options[question.answer]}`
                    : `Chưa chính xác! Đáp án đúng là: ${OPTION_LETTERS[question.answer]}. ${question.options[question.answer]}`}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Giải thích: {question.explanation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Controls & Lifelines */}
      <div className="pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={answered || lifeline5050 <= 0 || eliminatedOptions.length > 0}
            onClick={onUseFiftyFifty}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-indigo-400/35 bg-indigo-500/12 hover:bg-indigo-500/20 text-indigo-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Scissors className="w-4 h-4" aria-hidden="true" />
            <span>50/50</span>
            <span className="font-mono-num text-indigo-300">({lifeline5050})</span>
          </button>

          <button
            type="button"
            disabled={answered || lifelinePlus5 <= 0}
            onClick={onUseExtraTime}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-emerald-400/35 bg-emerald-500/12 hover:bg-emerald-500/20 text-emerald-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>+5 giây</span>
            <span className="font-mono-num text-emerald-300">({lifelinePlus5})</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onQuit}
            className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800/70 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Thoát trận
          </button>

          {answered && (
            <button
              type="button"
              onClick={onNextQuestion}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {currentIndex + 1 < totalQuestions ? 'Câu tiếp theo' : 'Xem kết quả'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
