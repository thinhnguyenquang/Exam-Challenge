import React from 'react';
import { ArrowRight, BookOpen, Check, Clock, Keyboard, Shield, Sparkles } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  CategoryId,
  DIFFICULTY_CONFIG,
  Difficulty,
} from '../types';

interface SetupScreenProps {
  playerName: string;
  onPlayerNameChange: (value: string) => void;
  questionCount: number;
  onQuestionCountChange: (count: number) => void;
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  selectedDifficulty: Difficulty;
  onSelectDifficulty: (diff: Difficulty) => void;
  onStartGame: () => void;
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

export const SetupScreen: React.FC<SetupScreenProps> = ({
  playerName,
  onPlayerNameChange,
  questionCount,
  onQuestionCountChange,
  selectedCategory,
  onSelectCategory,
  selectedDifficulty,
  onSelectDifficulty,
  onStartGame,
}) => {
  const activeCat = CATEGORY_OPTIONS.find((c) => c.id === selectedCategory);
  const actualCount = activeCat ? Math.min(questionCount, activeCat.count) : questionCount;

  return (
    <div className="space-y-8">
      {/* Hero Intro */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/90 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-amber-400">
            Ôn tập cuối kì 1 · Tiếng Anh Lớp 11 · Unit 1 – Unit 5
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
            Đấu Trường Kiến Thức Tiếng Anh 11
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Nhập tên thí sinh hoặc đội thi, chọn chuyên mục trọng tâm và mức độ thử thách để bắt đầu lượt thi tính giờ.
          </p>
        </div>
        <div className="text-left md:text-right shrink-0">
          <div className="text-xs text-slate-400">Quy mô ngân hàng đề</div>
          <div className="font-mono-num text-xl font-bold text-slate-100">30 câu hỏi chuẩn</div>
        </div>
      </div>

      {/* Main Setup Surface */}
      <div className="rounded-2xl bg-[#131A2A] border border-slate-800 p-6 md:p-8 space-y-8">
        {/* Player & Count Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="player-name" className="block text-sm font-semibold text-slate-200 mb-2">
              Tên thí sinh / Đội chơi
            </label>
            <input
              id="player-name"
              type="text"
              maxLength={25}
              value={playerName}
              onChange={(e) => onPlayerNameChange(e.target.value)}
              placeholder="Ví dụ: Nhóm 1 - 11A1"
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="question-count" className="block text-sm font-semibold text-slate-200 mb-2">
              Số lượng câu hỏi mỗi ván
            </label>
            <select
              id="question-count"
              value={questionCount}
              onChange={(e) => onQuestionCountChange(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-slate-700/80 text-white text-sm focus:outline-none focus:border-amber-400 transition-colors"
            >
              <option value={10}>10 câu (Thi đấu nhanh)</option>
              <option value={15}>15 câu (Tiêu chuẩn)</option>
              <option value={30}>30 câu (Toàn bộ ngân hàng đề)</option>
            </select>
          </div>
        </div>

        {/* Category Selection */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-slate-200">
              1. Chọn chuyên mục Tiếng Anh 11 (HK1)
            </span>
            <span className="text-xs text-slate-400 font-mono-num">
              Sẽ thi {actualCount} câu
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {CATEGORY_OPTIONS.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`group text-left p-4 rounded-xl border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isSelected
                      ? 'border-indigo-400 bg-indigo-500/15'
                      : 'border-slate-800 bg-[#0D1322] hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-semibold text-white text-sm">{cat.title}</div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-1.5 flex items-center gap-2">
                    <span>{cat.subtitle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num text-slate-300">{cat.count} câu</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty Selection */}
        <div>
          <div className="text-sm font-semibold text-slate-200 mb-3">
            2. Chọn mức độ thử thách
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {DIFFICULTIES.map((diffKey) => {
              const cfg = DIFFICULTY_CONFIG[diffKey];
              const isSelected = selectedDifficulty === diffKey;

              const activeStyle =
                diffKey === 'easy'
                  ? 'border-emerald-400 bg-emerald-500/12'
                  : diffKey === 'medium'
                    ? 'border-amber-400 bg-amber-500/12'
                    : 'border-rose-400 bg-rose-500/12';

              const titleColor =
                diffKey === 'easy'
                  ? 'text-emerald-300'
                  : diffKey === 'medium'
                    ? 'text-amber-300'
                    : 'text-rose-300';

              return (
                <button
                  key={diffKey}
                  type="button"
                  onClick={() => onSelectDifficulty(diffKey)}
                  className={`text-left p-4 rounded-xl border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isSelected
                      ? activeStyle
                      : 'border-slate-800 bg-[#0D1322] hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-bold text-sm ${titleColor}`}>
                      {cfg.label} ({cfg.viLabel})
                    </span>
                    <span className="font-mono-num text-xs font-semibold text-slate-300">
                      x{cfg.multiplier.toFixed(1)} điểm
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1.5">{cfg.description}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Action & Shortcuts */}
        <div className="pt-6 border-t border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>
                Phím tắt <span className="font-mono-num text-slate-200">A B C D</span> hoặc{' '}
                <span className="font-mono-num text-slate-200">1 2 3 4</span> để chọn nhanh
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>
                Mỗi ván có <span className="text-slate-200 font-medium">2 lượt 50/50</span> và{' '}
                <span className="text-slate-200 font-medium">2 lượt +5 giây</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>Trả lời càng nhanh điểm thưởng tốc độ càng cao</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>Chuỗi trả lời đúng liên tiếp cộng thưởng Combo</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartGame}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Bắt đầu thi đấu ({actualCount} câu)</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
