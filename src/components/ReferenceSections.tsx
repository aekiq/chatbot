import { ACADEMIC_TIMELINE, HUMANITIES_DEPARTMENTS } from '../data/humanitiesData.ts';

interface ReferenceSectionsProps {
  selectedDepartmentId: string;
  onSelectAndAskDepartment: (departmentId: string, sampleQuestion: string) => void;
}

export function ReferenceSections({
  selectedDepartmentId,
  onSelectAndAskDepartment,
}: ReferenceSectionsProps) {
  const departments = HUMANITIES_DEPARTMENTS.filter((dept) => dept.id !== 'all');

  return (
    <div className="space-y-16 pt-12 border-t border-stone-200">
      {/* Department Directory */}
      <section id="departments" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              인문대학 학과별 학사 안내
            </h2>
            <p className="text-sm text-stone-600">
              학과를 선택하면 해당 전공의 주요 교육과정과 졸업 요건을 바로 질문할 수 있습니다.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-stone-500">
            총 {departments.length}개 전공 안내
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept) => {
            const isActive = dept.id === selectedDepartmentId;
            return (
              <div
                key={dept.id}
                className={`flex flex-col justify-between p-5 bg-white border rounded-xl transition-colors ${
                  isActive ? 'border-[#1E3A8A]' : 'border-stone-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-lg font-semibold text-stone-900">
                      {dept.name}
                    </h3>
                    <span className="text-xs text-stone-500 shrink-0">
                      {dept.division}
                    </span>
                  </div>

                  <p className="text-xs text-stone-500">
                    {dept.coreTracks.join(' · ')}
                  </p>

                  <p className="text-sm text-stone-600 leading-relaxed">
                    {dept.graduationFocus}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => onSelectAndAskDepartment(dept.id, dept.sampleQuestion)}
                    className="text-xs font-semibold text-[#1E3A8A] hover:underline underline-offset-4 cursor-pointer"
                  >
                    이 학과 대표 질문하기
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Academic Timeline */}
      <section id="timeline" className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-serif text-2xl font-semibold text-stone-900">
            인문대학 주요 학사 일정 체크포인트
          </h2>
          <p className="text-sm text-stone-600">
            매 학기 놓치기 쉬운 전과·다전공·수강신청·졸업사정 시기를 미리 확인하세요.
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl divide-y divide-stone-200/80">
          {ACADEMIC_TIMELINE.map((event) => (
            <div
              key={event.period}
              className="p-5 sm:px-6 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-2 sm:gap-6 items-baseline"
            >
              <span className="font-mono text-sm font-medium text-[#1E3A8A] tabular-nums">
                {event.period}
              </span>
              <div className="space-y-1">
                <h3 className="text-[15px] font-semibold text-stone-900">
                  {event.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {event.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
