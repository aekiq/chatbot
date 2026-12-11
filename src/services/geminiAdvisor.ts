import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { AdvisingAnswer, ConversationTurn } from '../types/advising.ts';

export const GEMINI_SESSION_STORAGE_KEY = 'humanities_gemini_api_key';

const ADVISOR_SYSTEM_INSTRUCTION = `당신은 대한민국 4년제 종합대학 인문대학 소속의 전문 학사 지도 조교(Academic Advisor)입니다.
인문대학 학생(신입생, 재학생, 복학생, 전과·다전공 희망자)의 전공 교육과정, 수강신청, 복수전공/부전공/연계·융합전공, 졸업 요건(졸업학점, 전공기초, 전공필수, 졸업논문 및 공인어학성적 대체), 교직이수, 교환학생 학점 인정, 학사 일정 질문에 정확하고 친절하며 구조화된 한국어로 답변합니다.

답변 작성 원칙:
1. 인문대학 주요 학과(국어국문학과, 영어영문학과, 사학과, 철학과, 중어중문학과, 일어일문학과, 불어불문학과, 독어독문학과, 언어정보학과, 고고학과, 한문학과, 노어노문학과 등)의 보편적이고 표준적인 대한민국 대학 학사 제도를 바탕으로 실무적인 가이드를 제시하세요.
2. 사용자가 특정 대학명이나 학번을 명시하지 않은 경우, 일반적인 국공립·종합대학 인문대학 기준의 표준 수치(예: 졸업학점 130학점 내외, 단일전공/심화전공 약 60~72학점, 복수전공 36~42학점, 부전공 21학점 내외 등)를 제시하되, "소속 대학 학칙과 입학 학번(교육과정 적용 연도)에 따라 상이할 수 있음"을 명확히 구분하여 안내하세요.
3. 절대 존재하지 않는 대학 내부 사이트 URL, 내선 전화번호, 건물 호수를 지어내지 마세요.
4. 모든 내용은 학생이 한눈에 파악할 수 있도록 카드 형식의 각 필드(제목, 핵심 요약, 주요 안내 항목, 학점/기준 표, 유의사항, 추천 후속 질문)에 맞춰 간결하고 명료하게 작성하세요.
5. 한국어 문체는 정중하고 명료한 안내문체('~합니다', '~하십시오', '~을 권장합니다')를 사용하세요.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: '질문에 대한 답변 카드의 명확한 제목 (예: 사학과 복수전공 이수 학점 및 영역별 배분 안내)',
    },
    department: {
      type: Type.STRING,
      description: '관련 학과 또는 범위 (예: 인문대학 공통, 사학과, 국어국문학과)',
    },
    category: {
      type: Type.STRING,
      description: '학사 분류 (전공·다전공, 졸업 요건, 수강신청, 교직·자격, 학사 일정 중 가장 적합한 1가지)',
    },
    summary: {
      type: Type.STRING,
      description: '질문에 대한 핵심 결론 1~2문장 요약',
    },
    keyPoints: {
      type: Type.ARRAY,
      description: '학생이 꼭 알아야 할 세부 안내 항목 3~5개',
      items: {
        type: Type.OBJECT,
        properties: {
          label: {
            type: Type.STRING,
            description: '항목 소제목',
          },
          detail: {
            type: Type.STRING,
            description: '해당 항목에 대한 구체적이고 실용적인 설명 (1~3문장)',
          },
        },
        required: ['label', 'detail'],
      },
    },
    creditBreakdown: {
      type: Type.ARRAY,
      description: '질문과 관련된 표준 학점/기준/일정 요약 (관련 수치가 있을 때 2~4개, 없으면 빈 배열)',
      items: {
        type: Type.OBJECT,
        properties: {
          item: {
            type: Type.STRING,
            description: '기준 항목명',
          },
          value: {
            type: Type.STRING,
            description: '수치 또는 기준',
          },
          note: {
            type: Type.STRING,
            description: '부가 설명',
          },
        },
        required: ['item', 'value', 'note'],
      },
    },
    cautionNote: {
      type: Type.STRING,
      description: '학번별 교육과정 차이, 학과 사무실·수강편람 확인 필요성 등 주의사항 1~2문장',
    },
    followUpQuestions: {
      type: Type.ARRAY,
      description: '학생이 이어서 물어보기 좋은 관련 후속 질문 3개',
      items: {
        type: Type.STRING,
      },
    },
  },
  required: [
    'title',
    'department',
    'category',
    'summary',
    'keyPoints',
    'creditBreakdown',
    'cautionNote',
    'followUpQuestions',
  ],
};

export function getStoredGeminiApiKey(): string {
  try {
    return sessionStorage.getItem(GEMINI_SESSION_STORAGE_KEY)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function setStoredGeminiApiKey(apiKey: string): void {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    sessionStorage.removeItem(GEMINI_SESSION_STORAGE_KEY);
    return;
  }
  sessionStorage.setItem(GEMINI_SESSION_STORAGE_KEY, trimmed);
}

export function clearStoredGeminiApiKey(): void {
  try {
    sessionStorage.removeItem(GEMINI_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export async function askGeminiAdvisor(params: {
  apiKey: string;
  question: string;
  department: string;
  history: ConversationTurn[];
}): Promise<AdvisingAnswer> {
  const trimmedKey = params.apiKey.trim();
  if (!trimmedKey) {
    throw new Error('NO_API_KEY');
  }

  const ai = new GoogleGenAI({ apiKey: trimmedKey });

  const historyContext =
    params.history.length > 0
      ? `\n\n[이전 상담 맥락]\n${params.history
          .slice(-4)
          .map(
            (turn, idx) =>
              `${idx + 1}. (${turn.department}) 질문: ${turn.question}\n   요약 답변: ${turn.title} - ${turn.summary}`
          )
          .join('\n')}`
      : '';

  const userPrompt = `[선택된 학과/범위]: ${params.department}${historyContext}\n\n[학생 질문]\n${params.question}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: userPrompt,
      config: {
        systemInstruction: ADVISOR_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new Error('학사 안내 응답이 비어 있습니다. 잠시 후 다시 시도해 주세요.');
    }

    return JSON.parse(rawText) as AdvisingAnswer;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);

    if (
      message.includes('API_KEY_INVALID') ||
      message.includes('API key not valid') ||
      message.includes('PERMISSION_DENIED') ||
      message.includes('401') ||
      message.includes('403')
    ) {
      throw new Error(
        '입력하신 Gemini API 키가 유효하지 않거나 접근 권한이 없습니다. Google AI Studio에서 키를 확인한 뒤 다시 입력해 주세요.'
      );
    }

    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      throw new Error(
        'Gemini API 요청 한도를 초과했습니다. 잠시 기다린 뒤 다시 시도하거나 API 키 할당량을 확인해 주세요.'
      );
    }

    if (message.includes('NOT_FOUND') || message.includes('404')) {
      throw new Error(
        '요청한 Gemini 모델을 찾을 수 없습니다. API 키 상태 및 모델 접근 권한을 확인해 주세요.'
      );
    }

    if (message === 'NO_API_KEY') {
      throw err;
    }

    throw new Error(
      'Gemini API 호출 중 오류가 발생했습니다. 네트워크 연결과 API 키를 확인한 뒤 다시 시도해 주세요.'
    );
  }
}
