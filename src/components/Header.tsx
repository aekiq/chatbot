interface HeaderProps {
  hasApiKey: boolean;
  onOpenSettings: () => void;
}

export function Header({ hasApiKey, onOpenSettings }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#faf8f5]/95 backdrop-blur-sm border-b border-stone-200/90">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-serif text-lg font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
        >
          인문대학 학사 안내
        </a>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav
          aria-label="주요 메뉴"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          <a
            href="#ask-desk"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            질문 데스크
          </a>
          <a
            href="#answer-cards"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            답변 카드
          </a>
          <a
            href="#departments"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            학과별 안내
          </a>
          <a
            href="#timeline"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            학사 일정
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172D6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            {hasApiKey ? 'API 키 관리' : 'API 키 설정'}
          </button>
        </div>
      </div>
    </header>
  );
}
