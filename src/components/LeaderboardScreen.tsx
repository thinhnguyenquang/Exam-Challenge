import React, { useState } from 'react';
import { ArrowLeft, Trash2, Trophy } from 'lucide-react';
import { LeaderboardEntry } from '../types';

interface LeaderboardScreenProps {
  entries: LeaderboardEntry[];
  onClearHistory: () => void;
  onReturnHome: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  entries,
  onClearHistory,
  onReturnHome,
}) => {
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [diffFilter, setDiffFilter] = useState<string>('ALL');
  const [confirmingClear, setConfirmingClear] = useState<boolean>(false);

  const filtered = entries.filter((item) => {
    if (catFilter !== 'ALL' && item.category !== catFilter) return false;
    if (diffFilter !== 'ALL' && item.difficulty !== diffFilter) return false;
    return true;
  });

  return (
    <div className="rounded-2xl bg-[#131A2A] border border-slate-800 p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Bảng Xếp Hạng Trên Thiết Bị
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Lưu trữ tự động trên trình duyệt · Tối đa 50 thành tích cao nhất
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {entries.length > 0 && !confirmingClear && (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xóa lịch sử</span>
            </button>
          )}

          {confirmingClear && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmingClear(false);
                }}
                className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Xác nhận xóa
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Hủy
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Quay lại</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          aria-label="Lọc theo chuyên mục"
          className="px-3.5 py-2.5 rounded-xl bg-[#0B0F1A] border border-slate-700/80 text-sm text-white focus:outline-none focus:border-amber-400"
        >
          <option value="ALL">Tất cả chuyên mục</option>
          <option value="Mixed Final Challenge">Mixed Final Challenge (Tổng hợp)</option>
          <option value="Vocabulary & Collocations">Vocabulary & Collocations</option>
          <option value="Grammar in Use">Grammar in Use</option>
          <option value="Error ID & Communication">Error ID & Communication</option>
        </select>

        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value)}
          aria-label="Lọc theo mức độ"
          className="px-3.5 py-2.5 rounded-xl bg-[#0B0F1A] border border-slate-700/80 text-sm text-white focus:outline-none focus:border-amber-400"
        >
          <option value="ALL">Tất cả mức độ</option>
          <option value="easy">Easy (Khởi động)</option>
          <option value="medium">Medium (Vượt thử thách)</option>
          <option value="hard">Hard (Chinh phục)</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#0D1322] text-slate-400 text-xs border-b border-slate-800">
              <th className="py-3 px-4 font-semibold">Hạng</th>
              <th className="py-3 px-4 font-semibold">Thí sinh / Đội</th>
              <th className="py-3 px-4 font-semibold">Chuyên mục</th>
              <th className="py-3 px-4 font-semibold">Mức độ</th>
              <th className="py-3 px-4 font-semibold">Đúng</th>
              <th className="py-3 px-4 font-semibold text-right">Điểm</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 px-4 text-center text-slate-400 text-sm">
                  Chưa có dữ liệu xếp hạng cho bộ lọc này. Hãy vào đấu trường để ghi danh!
                </td>
              </tr>
            ) : (
              filtered.map((row, idx) => (
                <tr key={row.id} className="hover:bg-slate-800/35 transition-colors">
                  <td className="py-3.5 px-4 font-mono-num font-bold text-amber-300">
                    #{idx + 1}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{row.name}</div>
                    <div className="text-xs text-slate-400 font-mono-num">{row.date}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-300">{row.category}</td>
                  <td className="py-3.5 px-4 text-xs font-medium text-indigo-300 capitalize">
                    {row.difficulty}
                  </td>
                  <td className="py-3.5 px-4 font-mono-num text-emerald-300 font-semibold">
                    {row.correct} ({row.accuracy}%)
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num font-bold text-amber-300">
                    {row.score}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
