import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Search } from 'lucide-react';
import { QUESTIONS_BANK } from '../data/questions';
import { CategoryId, Difficulty } from '../types';

interface QuestionBankScreenProps {
  onStartPracticeCategory: (cat: CategoryId) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuestionBankScreen: React.FC<QuestionBankScreenProps> = ({
  onStartPracticeCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<CategoryId>('ALL');
  const [diffFilter, setDiffFilter] = useState<'ALL' | Difficulty>('ALL');
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [revealAll, setRevealAll] = useState(false);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return QUESTIONS_BANK.filter((q) => {
      if (catFilter !== 'ALL' && q.category !== catFilter) return false;
      if (diffFilter !== 'ALL' && q.difficulty !== diffFilter) return false;
      if (qLower) {
        const matchText =
          q.question.toLowerCase().includes(qLower) ||
          q.topic.toLowerCase().includes(qLower) ||
          q.explanation.toLowerCase().includes(qLower);
        if (!matchText) return false;
      }
      return true;
    });
  }, [searchQuery, catFilter, diffFilter]);

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleRevealAll = () => {
    const next = !revealAll;
    setRevealAll(next);
    const map: Record<number, boolean> = {};
    if (next) {
      QUESTIONS_BANK.forEach((q) => {
        map[q.id] = true;
      });
    }
    setRevealedIds(map);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Ngân Hàng 30 Câu Hỏi Ôn Tập
          </h2>
          <p className="text-sm text-slate-400">
            Tra cứu nhanh câu hỏi, đáp án và lời giải chi tiết theo từng Unit Tiếng Anh 11 (HK1).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleRevealAll}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-700 bg-[#131A2A] hover:border-slate-500 text-slate-200 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {revealAll ? (
              <>
                <EyeOff className="w-4 h-4" aria-hidden="true" />
                <span>Ẩn tất cả đáp án</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>Hiện tất cả đáp án</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onStartPracticeCategory(catFilter)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Thi thử chuyên mục này
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm từ khóa, Unit, ngữ pháp..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#131A2A] border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as CategoryId)}
          aria-label="Lọc chuyên mục"
          className="px-3.5 py-2.5 rounded-xl bg-[#131A2A] border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-400"
        >
          <option value="ALL">Tất cả chuyên mục (30 câu)</option>
          <option value="Vocabulary & Collocations">Vocabulary & Collocations (10 câu)</option>
          <option value="Grammar in Use">Grammar in Use (12 câu)</option>
          <option value="Error ID & Communication">Error ID & Communication (8 câu)</option>
        </select>

        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value as 'ALL' | Difficulty)}
          aria-label="Lọc mức độ"
          className="px-3.5 py-2.5 rounded-xl bg-[#131A2A] border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-400"
        >
          <option value="ALL">Tất cả mức độ</option>
          <option value="easy">Easy (Nền tảng)</option>
          <option value="medium">Medium (Trung bình)</option>
          <option value="hard">Hard (Phân hóa)</option>
        </select>
      </div>

      {/* Question List */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#131A2A] border border-slate-800 text-center text-slate-400 text-sm">
            Không tìm thấy câu hỏi phù hợp với từ khóa hoặc bộ lọc hiện tại.
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const isRevealed = Boolean(revealedIds[q.id]);
            return (
              <div
                key={q.id}
                className="rounded-xl bg-[#131A2A] border border-slate-800 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono-num font-bold text-slate-200">#{q.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize text-amber-300">{q.difficulty}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleReveal(q.id)}
                    className="text-xs font-semibold text-indigo-300 hover:text-indigo-200 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isRevealed ? 'Ẩn đáp án' : 'Xem đáp án'}
                  </button>
                </div>

                <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                  {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                  {q.options.map((opt, idx) => {
                    const isAnswer = idx === q.answer;
                    return (
                      <div
                        key={idx}
                        className={`px-3.5 py-2 rounded-lg border ${
                          isRevealed && isAnswer
                            ? 'border-emerald-500/50 bg-emerald-500/12 text-emerald-200 font-semibold'
                            : 'border-slate-800 bg-[#0D1322] text-slate-300'
                        }`}
                      >
                        <span className="font-mono-num font-bold mr-2">
                          {OPTION_LETTERS[idx]}.
                        </span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                {isRevealed && (
                  <p className="text-xs sm:text-sm text-slate-300 pt-2 border-t border-slate-800/80">
                    Giải thích: {q.explanation}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
