import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Trash2 } from 'lucide-react';
import type { AdvisingCardEntry } from '../types/advising.ts';

interface AnswerCardProps {
  entry: AdvisingCardEntry;
  indexNumber: number;
  onAskFollowUp: (followUpQuestion: string) => void;
  onRemove: (id: string) => void;
  isLoading: boolean;
}

export function AnswerCard({
  entry,
  indexNumber,
  onAskFollowUp,
  onRemove,
  isLoading,
}: AnswerCardProps) {
  const [copied, setCopied] = useState(false);
  const { answer } = entry;

  const handleCopy = async () => {
    const lines = [
      `[${answer.department} · ${answer.category}] ${answer.title}`,
      `질문: ${entry.question}`,
      '',
      answer.summary,
      '',
      ...answer.keyPoints.map((kp, i) => `${i + 1}. ${kp.label}: ${kp.detail}`),
    ];

    if (answer.creditBreakdown.length > 0) {
      lines.push('');
      lines.push('[학점 및 기준 요약]');
      for (const row of answer.creditBreakdown) {
        lines.push(`- ${row.item}: ${row.value} (${row.note})`);
      }
    }

    if (answer.cautionNote) {
      lines.push('');
      lines.push(`확인 사항: ${answer.cautionNote}`);
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <article className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-[0_1px_3px_rgba(28,25,23,0.04)] transition-opacity">
      {/* Card Header: Unboxed Metadata + Actions */}
      <div className="px-6 sm:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <span className="font-mono tabular-nums text-stone-700 font-medium">
            {String(indexNumber).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-stone-800">{answer.department}</span>
          <span aria-hidden="true">·</span>
          <span>{answer.category}</span>
          <span aria-hidden="true">·</span>
          <time className="font-mono tabular-nums">{entry.createdAt}</time>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#1E3A8A]" aria-hidden="true" />
                <span className="text-[#1E3A8A]">복사됨</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>답변 복사</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onRemove(entry.id)}
            aria-label="이 답변 카드 삭제"
            className="inline-flex items-center justify-center w-8 h-8 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-md transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Answer Body */}
      <div className="px-6 sm:px-8 py-6 space-y-6">
        {/* Student Question Line */}
        <p className="text-sm text-stone-500 leading-relaxed">
          <span className="font-semibold text-stone-700 mr-2">질문</span>
          {entry.question}
        </p>

        {/* Card Headline + Summary */}
        <div className="space-y-3">
          <h3 className="font-serif text-xl sm:text-[22px] font-semibold text-stone-900 leading-snug text-balance">
            {answer.title}
          </h3>
          <p className="text-[15px] text-stone-700 leading-[1.7] max-w-prose">
            {answer.summary}
          </p>
        </div>

        {/* Key Points Editorial List */}
        {answer.keyPoints.length > 0 && (
          <div className="pt-5 border-t border-stone-200/80 space-y-4">
            <h4 className="text-xs font-semibold text-stone-500 tracking-wide">
              세부 안내 항목
            </h4>
            <ol className="space-y-3.5">
              {answer.keyPoints.map((point, idx) => (
                <li
                  key={`${entry.id}-kp-${idx}`}
                  className="grid grid-cols-1 sm:grid-cols-[28px_1fr] gap-1 sm:gap-3"
                >
                  <span className="font-mono text-xs tabular-nums text-stone-400 pt-1">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <div className="space-y-1">
                    <div className="text-[15px] font-semibold text-stone-900">
                      {point.label}
                    </div>
                    <p className="text-sm text-stone-600 leading-[1.65] max-w-prose">
                      {point.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Credit / Criteria Breakdown Table */}
        {answer.creditBreakdown.length > 0 && (
          <div className="pt-5 border-t border-stone-200/80">
            <h4 className="text-xs font-semibold text-stone-500 tracking-wide mb-3">
              학점 및 이수 기준 요약
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-xs text-stone-500">
                    <th className="py-2 pr-4 font-medium">구분</th>
                    <th className="py-2 px-4 font-medium">기준</th>
                    <th className="py-2 pl-4 font-medium">비고</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {answer.creditBreakdown.map((row, idx) => (
                    <tr key={`${entry.id}-cb-${idx}`}>
                      <td className="py-2.5 pr-4 font-medium text-stone-800">
                        {row.item}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums font-medium text-[#1E3A8A] whitespace-nowrap">
                        {row.value}
                      </td>
                      <td className="py-2.5 pl-4 text-stone-600">
                        {row.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Follow-up Questions */}
        {answer.followUpQuestions.length > 0 && (
          <div className="pt-5 border-t border-stone-200/80">
            <h4 className="text-xs font-semibold text-stone-500 tracking-wide mb-3">
              이어서 질문하기
            </h4>
            <div className="flex flex-wrap gap-2">
              {answer.followUpQuestions.map((fq, idx) => (
                <button
                  key={`${entry.id}-fq-${idx}`}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onAskFollowUp(fq)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-700 bg-[#faf8f5] border border-stone-200 rounded-lg hover:border-[#1E3A8A]/50 hover:text-[#1E3A8A] transition-colors text-left cursor-pointer disabled:opacity-50"
                >
                  <span>{fq}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-stone-400" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Caution Note & Source Verification Footer Band */}
      {answer.cautionNote && (
        <div className="px-6 sm:px-8 py-4 bg-[#f5f2eb] border-t border-stone-200/80 text-xs text-stone-600 leading-relaxed space-y-1">
          <p>
            <span className="font-semibold text-stone-800 mr-2">확인 사항</span>
            {answer.cautionNote}
          </p>
          <p className="text-stone-500">
            AI 답변은 학사 요람 원문을 대신하지 않으므로, 최종 수강신청·졸업 사정 전 소속 대학 학칙 및 수강편람 원문과 비교해 확인하세요.
          </p>
        </div>
      )}
    </article>
  );
}
