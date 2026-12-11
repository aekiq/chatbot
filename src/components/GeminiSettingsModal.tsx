import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, KeyRound, ShieldAlert, Trash2, X } from 'lucide-react';

interface GeminiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasApiKey: boolean;
  promptNotice: string | null;
  onSaveKey: (apiKey: string) => void;
  onDeleteKey: () => void;
}

export function GeminiSettingsModal({
  isOpen,
  onClose,
  hasApiKey,
  promptNotice,
  onSaveKey,
  onDeleteKey,
}: GeminiSettingsModalProps) {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setApiKeyInput('');
      setLocalError(null);
      setActionMessage(null);
      return;
    }

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const candidate = apiKeyInput.trim();
    setLocalError(null);
    setActionMessage(null);

    if (!candidate) {
      setLocalError('Gemini API 키를 입력해 주세요.');
      return;
    }

    onSaveKey(candidate);
    setApiKeyInput('');
    setActionMessage('API 키가 현재 브라우저 탭(sessionStorage)에 임시 저장되었습니다.');
  };

  const handleDelete = () => {
    setApiKeyInput('');
    setLocalError(null);
    onDeleteKey();
    setActionMessage('저장된 API 키를 삭제했습니다.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gemini-settings-title"
        className="w-full max-w-lg bg-white border border-stone-200 rounded-xl shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
            <h2
              id="gemini-settings-title"
              className="font-serif text-lg font-semibold text-stone-900"
            >
              Gemini API 키 설정
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="설정창 닫기"
            className="inline-flex items-center justify-center w-8 h-8 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {promptNotice && (
            <div className="p-3.5 bg-[#f5f2eb] border border-stone-300 rounded-lg text-xs text-stone-800 leading-relaxed">
              {promptNotice}
            </div>
          )}

          {/* Current Status */}
          <div className="p-4 bg-[#faf8f5] border border-stone-200 rounded-lg space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-stone-500">
                현재 키 보관 상태
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  hasApiKey ? 'text-emerald-800' : 'text-stone-700'
                }`}
              >
                {hasApiKey && (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{hasApiKey ? '임시 저장됨 (현재 탭)' : '키 미입력'}</span>
              </span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              {hasApiKey
                ? '브라우저의 sessionStorage에 키가 임시 보관되어 있어 질문을 바로 실행할 수 있습니다. 탭을 닫으면 자동으로 사라집니다.'
                : 'Gemini API 키가 입력되지 않았습니다. 본인의 API 키를 입력하면 브라우저에서 직접 학사 안내 응답을 받아볼 수 있습니다.'}
            </p>
          </div>

          {/* Security Notice for Static Deployment */}
          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-lg space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>정적 웹앱 보안 안내</span>
            </div>
            <p className="text-xs text-amber-950 leading-relaxed">
              정적 웹사이트(GitHub Pages)에서는 브라우저가 Gemini API를 직접 호출하므로, 공용 PC에서 사용 후에는 반드시 <strong>키 삭제</strong>를 누르거나 브라우저 탭을 닫아 주세요. API 키는 소스 코드에 포함하지 말고 개인 키만 입력하세요.
            </p>
          </div>

          {/* Password-Masked API Key Input */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <label
              htmlFor="gemini-modal-api-key"
              className="block text-xs font-semibold text-stone-700"
            >
              Gemini API 키 (비밀번호 마스킹)
            </label>
            <input
              ref={inputRef}
              id="gemini-modal-api-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="AIza... 형태의 본인 Gemini API 키를 입력하세요"
              className="w-full px-3.5 py-2.5 text-sm text-stone-900 bg-[#faf8f5] border border-stone-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
            />

            {localError && (
              <p className="text-xs text-red-700 font-medium">{localError}</p>
            )}

            {actionMessage && (
              <p className="text-xs text-[#1E3A8A] font-medium leading-relaxed">
                {actionMessage}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleDelete}
                disabled={!hasApiKey}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>키 삭제</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  닫기
                </button>
                <button
                  type="submit"
                  disabled={!apiKeyInput.trim()}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  임시 저장
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
