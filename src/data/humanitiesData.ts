export interface DepartmentInfo {
  id: string;
  name: string;
  division: string;
  coreTracks: string[];
  graduationFocus: string;
  sampleQuestion: string;
}

export interface AcademicEvent {
  period: string;
  title: string;
  detail: string;
}

export const HUMANITIES_DEPARTMENTS: DepartmentInfo[] = [
  {
    id: 'all',
    name: '인문대 전체',
    division: '공통 학사',
    coreTracks: ['전공기초·교양', '복수·부전공', '교직이수', '졸업 요건'],
    graduationFocus: '총 130학점 내외 이수 및 제2전공(심화·복수·연계) 의무 이수 기준 확인',
    sampleQuestion: '인문대학 복수전공과 부전공의 최소 이수 학점 차이가 어떻게 되나요?',
  },
  {
    id: 'korean',
    name: '국어국문학과',
    division: '어문학계열',
    coreTracks: ['고전문학', '현대문학', '국어학'],
    graduationFocus: '졸업논문 또는 학술대회 발표·자격증 대체 요건, 교직이수 과목 안배',
    sampleQuestion: '국어국문학과 전공필수 과목 구성과 교직이수 시 주의할 점을 알려주세요.',
  },
  {
    id: 'english',
    name: '영어영문학과',
    division: '어문학계열',
    coreTracks: ['영문학', '영어학', '영어번역·실무'],
    graduationFocus: '공인영어성적(TOEIC·TOEFL 등) 졸업인증 기준 및 원어강의 이수 요건',
    sampleQuestion: '영어영문학과 졸업 요건 중 공인어학성적 기준과 원어강의 필수 여부가 궁금합니다.',
  },
  {
    id: 'history',
    name: '사학과',
    division: '인문과학계열',
    coreTracks: ['한국사', '동양사', '서양사'],
    graduationFocus: '3개 분과 균형 이수 및 사료 강독·답사 교과목 이수 기준',
    sampleQuestion: '사학과 전공 시 한국사·동양사·서양사 영역을 균형 있게 들어야 하나요?',
  },
  {
    id: 'philosophy',
    name: '철학과',
    division: '인문과학계열',
    coreTracks: ['서양철학', '동양철학', '논리학·윤리학'],
    graduationFocus: '원전 강독 세미나 및 졸업논문 지도교수 배정 절차',
    sampleQuestion: '철학과 졸업논문 준비 일정과 다른 학과 복수전공 추천 조합을 알려주세요.',
  },
  {
    id: 'chinese',
    name: '중어중문학과',
    division: '어문학계열',
    coreTracks: ['중국어학', '중국고전문학', '중국현대문학·지역학'],
    graduationFocus: 'HSK 등급 등 어학 인증 요건 및 중문 강독 교과 이수',
    sampleQuestion: '중어중문학과 졸업 인증 HSK 등급과 초급/중급 중국어 수강 로드맵을 알려주세요.',
  },
  {
    id: 'japanese',
    name: '일어일문학과',
    division: '어문학계열',
    coreTracks: ['일본어학', '일본문학', '일본사회·문화'],
    graduationFocus: 'JLPT·JPT 등 일본어 능력 인증 기준 및 교환학생 학점 인정',
    sampleQuestion: '일어일문학과 JLPT 졸업 요건과 해외 교류(교환학생) 학점 인정 절차가 궁금해요.',
  },
  {
    id: 'french',
    name: '불어불문학과',
    division: '어문학계열',
    coreTracks: ['프랑스어학', '프랑스문학', '프랑스문화·예술'],
    graduationFocus: 'DELF 어학 인증 요건 및 기초 문법·회화 단계별 수강 순서',
    sampleQuestion: '불어불문학과 입학 후 프랑스어 기초가 없어도 전공 수강을 따라갈 수 있을까요?',
  },
  {
    id: 'german',
    name: '독어독문학과',
    division: '어문학계열',
    coreTracks: ['독일어학', '독일문학', '독일사상·문화'],
    graduationFocus: 'Goethe-Zertifikat 등 독일어 인증 기준 및 원전 강독 세미나',
    sampleQuestion: '독어독문학과 전공 이수 체계와 어학 인증 대체 기준이 어떻게 되나요?',
  },
  {
    id: 'linguistics',
    name: '언어정보학과',
    division: '융합인문계열',
    coreTracks: ['이론언어학', '전산언어학', '코퍼스·자연어처리'],
    graduationFocus: '인문 기초 언어학과 프로그래밍·데이터 분석 융합 과목 연계',
    sampleQuestion: '언어정보학과에서 전산언어학이나 AI·소프트웨어 융합전공을 함께 듣는 방법을 알려주세요.',
  },
  {
    id: 'archaeology',
    name: '고고학과',
    division: '인문과학계열',
    coreTracks: ['선사·역사고고학', '야외발굴실습', '박물관·문화유산'],
    graduationFocus: '정규 야외발굴조사 및 박물관 현장실습 학점 이수 요건',
    sampleQuestion: '고고학과 야외발굴실습과 학예사(박물관) 자격 연계 과목 이수 방법을 알려주세요.',
  },
];

export const QUICK_QUESTIONS: { label: string; departmentId: string; prompt: string }[] = [
  {
    label: '복수전공·부전공 차이',
    departmentId: 'all',
    prompt: '인문대 학생이 복수전공, 부전공, 연계전공 중 선택할 때 이수 학점과 졸업 요건 차이가 어떻게 되나요?',
  },
  {
    label: '1학년 전공기초 수강 팁',
    departmentId: 'all',
    prompt: '인문대학 신입생이 1학년 때 교양과 전공기초 과목을 어떻게 배분해서 수강신청하는 게 좋을까요?',
  },
  {
    label: '졸업논문·어학인증 대체',
    departmentId: 'all',
    prompt: '인문대 졸업논문 외에 공인어학성적이나 자격증으로 졸업 요건을 대체하는 절차가 궁금합니다.',
  },
  {
    label: '교직이수 신청 조건',
    departmentId: 'korean',
    prompt: '인문대학 어문·사학 계열에서 교직이수 신청 시기, 선발 학점 기준, 필수 이수 과목 구성을 알려주세요.',
  },
];

export const ACADEMIC_TIMELINE: AcademicEvent[] = [
  {
    period: '1월 · 7월',
    title: '전과 및 다전공(복수·부·연계전공) 신청',
    detail: '2개 학기 이상 이수 예정자 대상 신청 접수, 직전 학기 평점평균 및 학과별 선발 기준 확인',
  },
  {
    period: '2월 · 8월',
    title: '정규 수강신청 및 졸업사정 예비 점검',
    detail: '학년별 수강신청, 장바구니 예비수강, 졸업예정자 자가진단 및 전공필수 누락 여부 점검',
  },
  {
    period: '3월 · 9월',
    title: '수강신청 정정 및 학점포기·재이수 확인',
    detail: '개강 첫 주 수강정정 기간 내 폐강 과목 대체 신청 및 재이수 성적 상한 규정 확인',
  },
  {
    period: '5월 · 11월',
    title: '졸업논문 계획서 제출 및 교직·장학 신청',
    detail: '졸업논문 지도교수 배정 및 대체 공인어학성적(TOEIC·HSK·JLPT 등) 증빙 서류 제출',
  },
];
