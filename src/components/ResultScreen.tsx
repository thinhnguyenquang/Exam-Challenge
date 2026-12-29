import React from 'react';
import { Award, CheckCircle2, Home, RotateCcw, Trophy } from 'lucide-react';
import { WrongQuestionRecord } from '../types';

interface ResultScreenProps {
  playerName: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  maxCombo: number;
  wrongQuestions: WrongQuestionRecord[];
  isRetryMode: boolean;
  onRetryMistakes: () => void;
  onPlayAgain: () => void;
  onOpenLeaderboard: () => void;
  onReturnHome: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const ResultScreen: React.FC<ResultScreenProps> = ({
  playerName,
  score,
  correctCount,
  totalQuestions,
  maxCombo,
  wrongQuestions,
  isRetryMode,
  onRetryMistakes,
  onPlayAgain,
  onOpenLeaderboard,
  onReturnHome,
}) => {
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  let verdict = `Cố lên, ${playerName}! Xem phần giải thích bên dưới và thử lại ngay nào.`;
  if (accuracy >= 80) {
    verdict = `Xuất sắc, ${playerName}! Bạn đã sẵn sàng chinh phục kì thi cuối kì 1.`;
  } else if (accuracy >= 50) {
    verdict = `Làm tốt lắm, ${playerName}! Hãy ôn lại vài câu sai để đạt điểm tối đa nhé.`;
  }

  return (
    <div className="rounded-2xl bg-[#131A2A] border border-slate-800 p-6 sm:p-8 space-y-8">
      {/* Header Summary */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-400 mb-1">
          <Award className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          {isRetryMode ? 'Hoàn Thành Ôn Tập Câu Sai' : 'Hoàn Thành Trận Đấu'}
        </h2>
        <p className="text-sm text-slate-300 max-w-xl mx-auto">{verdict}</p>
      </div>

      {/* 4-Column Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-[#0D1322] border border-slate-800 text-center">
          <div className="text-xs text-slate-400">Tổng điểm</div>
          <div className="font-mono-num text-2xl font-bold text-amber-300 mt-1">{score}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#0D1322] border border-slate-800 text-center">
          <div className="text-xs text-slate-400">Số câu đúng</div>
          <div className="font-mono-num text-2xl font-bold text-emerald-400 mt-1">
            {correctCount}/{totalQuestions}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#0D1322] border border-slate-800 text-center">
          <div className="text-xs text-slate-400">Độ chính xác</div>
          <div className="font-mono-num text-2xl font-bold text-indigo-300 mt-1">{accuracy}%</div>
        </div>
        <div className="p-4 rounded-xl bg-[#0D1322] border border-slate-800 text-center">
          <div className="text-xs text-slate-400">Combo cao nhất</div>
          <div className="font-mono-num text-2xl font-bold text-orange-300 mt-1">x{maxCombo}</div>
        </div>
      </div>

      {/* Mistakes Review */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-white">
            Ôn lại các câu trả lời sai / hết giờ
          </h3>
          <span className="font-mono-num text-xs text-slate-400">
            {wrongQuestions.length} câu cần xem lại
          </span>
        </div>

        {wrongQuestions.length === 0 ? (
          <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Tuyệt vời! Bạn trả lời chính xác toàn bộ câu hỏi trong lượt này.</span>
          </div>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {wrongQuestions.map((item, idx) => {
              const q = item.questionObj;
              return (
                <div
                  key={`${q.id}-${idx}`}
                  className="p-4 rounded-xl bg-[#0D1322] border border-slate-800 space-y-2 text-sm"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono-num text-slate-300">Câu {idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topic}</span>
                  </div>
                  <div className="font-semibold text-white leading-snug">{q.question}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="text-rose-300">
                      Bạn chọn: <span className="font-medium">{item.userChoice}</span>
                    </div>
                    <div className="text-emerald-300">
                      Đáp án đúng:{' '}
                      <span className="font-bold">
                        {OPTION_LETTERS[q.answer]}. {q.options[q.answer]}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 pt-1 border-t border-slate-800/80">
                    Giải thích: {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="pt-5 border-t border-slate-800 flex flex-wrap items-center justify-center gap-3">
        {wrongQuestions.length > 0 && (
          <button
            type="button"
            onClick={onRetryMistakes}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Luyện lại {wrongQuestions.length} câu sai</span>
          </button>
        )}

        <button
          type="button"
          onClick={onPlayAgain}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Chơi ván mới</span>
        </button>

        <button
          type="button"
          onClick={onOpenLeaderboard}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-700 bg-[#0D1322] hover:border-slate-500 text-slate-200 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trophy className="w-4 h-4 text-amber-400" aria-hidden="true" />
          <span>Bảng xếp hạng</span>
        </button>

        <button
          type="button"
          onClick={onReturnHome}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>Về màn hình chính</span>
        </button>
      </div>
    </div>
  );
};
