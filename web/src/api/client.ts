import { normalizePersona, personas, workspace, type ApiPersona, type Persona } from "../fixtures/personas";
import { isStaticDemoMode } from "../config/demoMode";

// API 호출과 데모 폴백 응답을 한곳에서 모아 프런트 동작을 단일 진입점에서 관리한다.
export async function getCurrentWorkspace() {
  return fetchJson("/api/workspaces/current", workspace);
}

// 서버 persona 응답을 프런트 Persona 타입으로 정규화해 화면 렌더링이 동일 스키마를 사용하도록 맞춘다.
export async function getPersonas() {
  const fallback = { personas };
  const response = await fetchJson<{ personas: ApiPersona[] }>("/api/personas", {
    personas: personas.map((persona) => ({
      id: persona.id,
      display_name: persona.displayName,
      department_ids: persona.departmentIds,
      role: persona.role,
    })),
  });

  return {
    personas: response.personas.map(normalizePersona),
  };
}

export type AuthSession = {
  workspace_id: string;
  user_id: string;
  display_name: string;
  department_ids: string[];
  role: "employee" | "admin";
  auth_mode: "demo" | "trusted_headers";
  source: string;
};

export async function getAuthSession() {
  return fetchJson<AuthSession>("/api/auth/session", fallbackAuthSession);
}

// 화면 전반에서 재사용되는 API 응답 모델.
// 타입을 분리해 화면/테스트가 동일한 인터페이스를 가리키도록 유지한다.
export type RetrievalResult = {
  rank: number;
  chunk_id: string;
  document_id: string;
  workspace_id: string;
  title: string;
  source_uri: string | null;
  chunk_index: number;
  text: string;
  score: number;
  visibility: "public" | "department" | "private";
  department_ids: string[];
  access_reason: "owner" | "public" | "department_match";
};

export type RetrievalResponse = {
  query: string;
  results: RetrievalResult[];
};

export type AnswerCitation = {
  rank: number;
  chunk_id: string;
  document_id: string;
  title: string;
  source_uri: string | null;
  quote: string;
  score: number;
};

export type AnswerResponse = {
  query: string;
  answer: string | null;
  citations: AnswerCitation[];
  refusal_reason: string | null;
  provider: "fake";
  token_count: number;
  estimated_cost_usd: number;
  latency_ms: number;
  retrieved_count: number;
};

export type DocumentSummary = {
  id: string;
  workspace_id: string;
  title: string;
  source_uri: string | null;
  content_type: string;
  owner_user_id: string;
  department_ids: string[];
  visibility: "public" | "department" | "private";
  indexing_status: "queued" | "indexing" | "ready" | "failed";
  chunk_count: number;
};

export type DocumentChunkPreview = {
  id: string;
  document_id: string;
  workspace_id: string;
  chunk_index: number;
  text: string;
  embedding_dimensions: number;
};

export type DocumentListResponse = {
  documents: DocumentSummary[];
};

export type DocumentDetailResponse = {
  document: DocumentSummary;
  chunks: DocumentChunkPreview[];
};

export type DocumentUpdatePayload = {
  title?: string;
  source_uri?: string | null;
  content?: string;
  content_type?: string;
  owner_user_id?: string;
  department_ids?: string[];
  visibility?: DocumentSummary["visibility"];
};

export type AdminDocumentUpdateResponse = {
  document: DocumentSummary;
  chunk_count: number;
};

export type AdminDocumentDeleteResponse = {
  document_id: string;
  workspace_id: string;
  deleted: boolean;
};

export type AdminAuditLog = {
  id: string;
  workspace_id: string;
  actor_user_id: string;
  action: "document.updated" | "document.deleted" | string;
  document_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
};

export type AdminAuditLogsResponse = {
  logs: AdminAuditLog[];
};

export type MetricsSummary = {
  workspace_id: string;
  searches: number;
  p95_latency_ms: number;
  estimated_cost_usd: number;
  retrieval_hit_rate: number;
  zero_result_rate: number;
  provider: string;
};

export type QueryTrendPoint = {
  date: string;
  retrieval_count: number;
  answer_count: number;
  zero_result_count: number;
  avg_latency_ms: number;
};

export type QueryTrendResponse = {
  workspace_id: string;
  points: QueryTrendPoint[];
};

export type RecentQuery = {
  id: string;
  workspace_id: string;
  user_id: string;
  query: string;
  mode: "retrieval" | "answer";
  latency_ms: number;
  retrieved_count: number;
  top_score: number;
  provider: string;
  created_at: string;
};

export type RecentQueriesResponse = {
  queries: RecentQuery[];
};

export type QueryRetrievalSnapshot = {
  rank: number;
  chunk_id: string;
  document_id: string;
  title: string;
  source_uri: string | null;
  score: number;
  access_reason: string;
};

export type QueryAnswerSnapshot = {
  answer: string | null;
  refusal_reason: string | null;
  provider: string;
  token_count: number;
  estimated_cost_usd: number;
  latency_ms: number;
};

export type QueryCitationSnapshot = {
  rank: number;
  chunk_id: string;
  document_id: string;
  title: string;
  source_uri: string | null;
  quote: string;
  score: number;
};

export type QueryDetailResponse = {
  query: RecentQuery;
  retrieval_results: QueryRetrievalSnapshot[];
  answer: QueryAnswerSnapshot | null;
  citations: QueryCitationSnapshot[];
};

export type TopEvidenceItem = {
  document_id: string;
  title: string;
  source_uri: string | null;
  retrieval_count: number;
  citation_count: number;
  avg_score: number;
};

export type TopEvidenceResponse = {
  workspace_id: string;
  items: TopEvidenceItem[];
};

export type EvalCaseResult = {
  case_id: string;
  question: string;
  user_id: string;
  expected_document_ids: string[];
  retrieved_document_ids: string[];
  citation_document_ids: string[];
  retrieval_hit: boolean;
  citation_covered: boolean;
};

export type EvalRun = {
  id: string;
  workspace_id: string;
  dataset_id: string;
  provider: "fake";
  case_count: number;
  retrieval_hit_rate: number;
  citation_coverage: number;
  created_at: string;
  cases: EvalCaseResult[];
};

export type EvalRunsResponse = {
  runs: EvalRun[];
};

// 화면별 호출은 동일 경로 규약을 공유하고, route/path만 달리 바인딩한다.
export async function loadEvalRuns(workspaceId: string) {
  return fetchJson<EvalRunsResponse>(
    `/api/eval-runs?workspace_id=${encodeURIComponent(workspaceId)}`,
    { runs: [fallbackEvalRun] },
  );
}

export type OperationsSummary = {
  metrics: MetricsSummary;
  source: "api" | "example";
};

export async function loadOperationsSummary(workspaceId: string): Promise<OperationsSummary> {
  const metrics = await fetchJson<MetricsSummary>(
    `/api/metrics/summary?workspace_id=${encodeURIComponent(workspaceId)}`,
    fallbackMetrics,
  );
  return { metrics, source: metrics === fallbackMetrics ? "example" : "api" };
}

export async function loadQueryTrend(workspaceId: string) {
  return fetchJson<QueryTrendResponse>(
    `/api/metrics/trend?workspace_id=${encodeURIComponent(workspaceId)}`,
    { workspace_id: workspaceId, points: fallbackTrend },
  );
}

export async function loadRecentQueries(workspaceId: string) {
  return fetchJson<RecentQueriesResponse>(
    `/api/queries/recent?workspace_id=${encodeURIComponent(workspaceId)}`,
    { queries: fallbackQueries },
  );
}

export async function loadQueryDetail(workspaceId: string, queryId: string) {
  return fetchJson<QueryDetailResponse>(
    `/api/queries/${encodeURIComponent(queryId)}?workspace_id=${encodeURIComponent(workspaceId)}`,
    fallbackQueryDetail(workspaceId, queryId),
  );
}

export async function loadTopEvidence(workspaceId: string) {
  return fetchJson<TopEvidenceResponse>(
    `/api/evidence/top?workspace_id=${encodeURIComponent(workspaceId)}`,
    { workspace_id: workspaceId, items: fallbackTopEvidence },
  );
}

export async function loadDocuments(workspaceId: string) {
  return fetchJson<DocumentListResponse>(
    `/api/documents?workspace_id=${encodeURIComponent(workspaceId)}`,
    { documents: fallbackDocuments },
  );
}

export async function loadDocumentDetail(workspaceId: string, documentId: string) {
  return fetchJson<DocumentDetailResponse>(
    `/api/documents/${encodeURIComponent(documentId)}?workspace_id=${encodeURIComponent(workspaceId)}`,
    fallbackDocumentDetail(documentId),
  );
}

// admin endpoint는 인증 헤더를 붙여 호출한다.
export async function loadAdminAuditLogs(persona: Persona) {
  return fetchAdminJson<AdminAuditLogsResponse>(
    "/api/admin/audit-logs",
    { logs: fallbackAuditLogs },
    {
      headers: adminIdentityHeaders(persona),
    },
  );
}

export async function updateAdminDocument({
  documentId,
  persona,
  payload,
}: {
  documentId: string;
  persona: Persona;
  payload: DocumentUpdatePayload;
}) {
  return fetchAdminJson<AdminDocumentUpdateResponse>(
    `/api/admin/documents/${encodeURIComponent(documentId)}`,
    fallbackAdminUpdate(documentId, payload),
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...adminIdentityHeaders(persona),
      },
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteAdminDocument({ documentId, persona }: { documentId: string; persona: Persona }) {
  return fetchAdminJson<AdminDocumentDeleteResponse>(
    `/api/admin/documents/${encodeURIComponent(documentId)}`,
    {
      document_id: documentId,
      workspace_id: workspace.id,
      deleted: true,
    },
    {
      method: "DELETE",
      headers: adminIdentityHeaders(persona),
    },
  );
}

export async function loadRetrieval({
  workspaceId,
  persona,
  query,
  topK = 5,
  scoreThreshold = 0,
}: {
  workspaceId: string;
  persona: Persona;
  query: string;
  topK?: number;
  scoreThreshold?: number;
}) {
  // 페이지에서 조절한 검색 제한값을 서버로 그대로 전달해 실험값 비교를 보존한다.
  return fetchJson<RetrievalResponse>("/api/retrieve", {
    query,
    results: fallbackResults(persona),
  }, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      workspace_id: workspaceId,
      user_id: persona.id,
      department_ids: persona.departmentIds,
      query,
      top_k: topK,
      score_threshold: scoreThreshold,
    }),
  });
}

export async function loadAnswer({
  workspaceId,
  persona,
  query,
  topK = 5,
  scoreThreshold = 0,
}: {
  workspaceId: string;
  persona: Persona;
  query: string;
  topK?: number;
  scoreThreshold?: number;
}) {
  // 검색과 답변은 동일한 상위 파라미터를 쓰며 결과만 타입과 UI 집약이 다르다.
  return fetchJson<AnswerResponse>("/api/answer", fallbackAnswer(persona, query), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      workspace_id: workspaceId,
      user_id: persona.id,
      department_ids: persona.departmentIds,
      query,
      top_k: topK,
      score_threshold: scoreThreshold,
    }),
  });
}

// 데모 모드에서는 네트워크를 건너뛰고, 실패 시에도 fallback 타입으로 복구한다.
// 덕분에 화면 동작은 유지하고 실제 API 의존성을 분리해 디버깅할 수 있다.
async function fetchJson<T>(path: string, fallback: T, init?: RequestInit): Promise<T> {
  if (isStaticDemoMode) {
    return fallback;
  }

  try {
    const response = await fetch(path, init);
    if (!response.ok) {
      return fallback;
    }
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

async function fetchAdminJson<T>(path: string, fallback: T, init?: RequestInit): Promise<T> {
  if (isStaticDemoMode) {
    return fallback;
  }

  const response = await fetch(path, init);
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `admin request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

// 관리자 요청에는 사용자 식별과 권한 정보를 헤더로 전달한다.
// role/부서가 서버측 정책 경로와 동기화되어야 하므로 공통 함수로 고정한다.
function adminIdentityHeaders(persona: Persona): HeadersInit {
  return {
    "x-enterprise-workspace-id": workspace.id,
    "x-enterprise-user-id": persona.id,
    "x-enterprise-display-name": persona.displayName,
    "x-enterprise-department-ids": persona.departmentIds.join(","),
    "x-enterprise-role": persona.role,
  };
}

// 문서 목록 폴백은 목록/상세 화면에서 공통 참조되는 최소 문서 집합이다.
const fallbackDocuments: DocumentSummary[] = [
  {
    id: "doc_1",
    workspace_id: "acme",
    title: "Remote Access Policy",
    source_uri: "policy://remote-access",
    content_type: "text/markdown",
    owner_user_id: "admin-platform",
    department_ids: ["platform", "security"],
    visibility: "public",
    indexing_status: "ready",
    chunk_count: 1,
  },
  {
    id: "doc_2",
    workspace_id: "acme",
    title: "Security Incident Manual",
    source_uri: "policy://security-incident",
    content_type: "text/markdown",
    owner_user_id: "mina-security",
    department_ids: ["security"],
    visibility: "department",
    indexing_status: "ready",
    chunk_count: 1,
  },
  {
    id: "doc_3",
    workspace_id: "acme",
    title: "Finance Reimbursement Policy",
    source_uri: "policy://finance-reimbursement",
    content_type: "text/markdown",
    owner_user_id: "joon-finance",
    department_ids: ["finance"],
    visibility: "department",
    indexing_status: "ready",
    chunk_count: 1,
  },
  {
    id: "doc_4",
    workspace_id: "acme",
    title: "Executive Access Exception",
    source_uri: "policy://executive-access",
    content_type: "text/markdown",
    owner_user_id: "admin-platform",
    department_ids: ["platform"],
    visibility: "private",
    indexing_status: "ready",
    chunk_count: 1,
  },
];

// 인증 세션 폴백은 기본 사용자로 초기 화면이 무중단 동작하도록 만든다.
const fallbackAuthSession: AuthSession = {
  workspace_id: workspace.id,
  user_id: personas[0].id,
  display_name: personas[0].displayName,
  department_ids: personas[0].departmentIds,
  role: personas[0].role,
  auth_mode: "demo",
  source: "demo_persona",
};

// 문서 상세 응답이 없을 때도 첫 번째 문서를 선택해 상세 패널이 빈 화면이 되지 않게 한다.
function fallbackDocumentDetail(documentId: string): DocumentDetailResponse {
  const document = fallbackDocuments.find((item) => item.id === documentId) ?? fallbackDocuments[0];
  return {
    document,
    chunks: [
      {
        id: `${document.id}-chunk-1`,
        document_id: document.id,
        workspace_id: document.workspace_id,
        chunk_index: 0,
        text: fallbackChunkText(document.title),
        embedding_dimensions: 32,
      },
    ],
  };
}

// 데모 텍스트는 제목 키워드로 분기해 시나리오별 근거 표시 예시를 제공한다.
function fallbackChunkText(title: string): string {
  if (title.includes("Security")) {
    return "보안 사고 발생 시 즉시 Security on-call 채널에 알리고 incident commander를 지정합니다.";
  }
  if (title.includes("Finance")) {
    return "식대 정산 기준은 영수증 제출과 프로젝트 코드 입력을 포함합니다.";
  }
  if (title.includes("Executive")) {
    return "임원 접근 예외 절차는 platform admin owner 승인이 있어야 진행됩니다.";
  }
  return "VPN 등록 절차는 사내 포털에서 기기 등록을 완료한 뒤 보안 승인을 요청합니다.";
}

// 감사 로그 폴백은 관리 패널 상태/메시지 렌더링을 안정화한다.
const fallbackAuditLogs: AdminAuditLog[] = [
  {
    id: "audit_demo_updated",
    workspace_id: "acme",
    actor_user_id: "admin-platform",
    action: "document.updated",
    document_id: "doc_1",
    details: {
      title: "Remote Access Policy",
      visibility: "public",
      indexing_status: "ready",
    },
    created_at: "2026-05-26T10:20:00+09:00",
  },
  {
    id: "audit_demo_deleted",
    workspace_id: "acme",
    actor_user_id: "admin-platform",
    action: "document.deleted",
    document_id: "doc_4",
    details: {
      title: "Executive Access Exception",
      visibility: "private",
    },
    created_at: "2026-05-26T10:10:00+09:00",
  },
];

// 관리자 업데이트 폴백은 payload 반영치로 문서 본문/메타 반영 상태를 흉내 낸다.
function fallbackAdminUpdate(documentId: string, payload: DocumentUpdatePayload): AdminDocumentUpdateResponse {
  const current = fallbackDocuments.find((item) => item.id === documentId) ?? fallbackDocuments[0];
  const document = {
    ...current,
    title: payload.title ?? current.title,
    source_uri: payload.source_uri ?? current.source_uri,
    content_type: payload.content_type ?? current.content_type,
    owner_user_id: payload.owner_user_id ?? current.owner_user_id,
    department_ids: payload.department_ids ?? current.department_ids,
    visibility: payload.visibility ?? current.visibility,
    indexing_status: "ready" as const,
  };

  return {
    document,
    chunk_count: payload.content ? Math.max(1, payload.content.split(/\n\s*\n/).filter(Boolean).length) : current.chunk_count,
  };
}

// 운영 지표 폴백으로 summary 카드에서 비어 있는 KPI가 렌더되지 않도록 기본값을 둔다.
const fallbackMetrics: MetricsSummary = {
  workspace_id: "acme",
  searches: 128,
  p95_latency_ms: 184,
  estimated_cost_usd: 0,
  retrieval_hit_rate: 0.92,
  zero_result_rate: 0.08,
  provider: "fake",
};

// 최근 쿼리 폴백은 사용자·지연·스코어 뷰를 위한 최소 샘플을 제공한다.
const fallbackQueries: RecentQuery[] = [
  {
    id: "query_001",
    workspace_id: "acme",
    user_id: "mina-security",
    query: "security incident evidence",
    mode: "retrieval",
    latency_ms: 142,
    retrieved_count: 2,
    top_score: 0.603023,
    provider: "fake",
    created_at: "2026-05-21T08:42:00+09:00",
  },
  {
    id: "query_002",
    workspace_id: "acme",
    user_id: "joon-finance",
    query: "meal reimbursement receipt",
    mode: "retrieval",
    latency_ms: 118,
    retrieved_count: 1,
    top_score: 0.512401,
    provider: "fake",
    created_at: "2026-05-21T08:35:00+09:00",
  },
];

// 추세 그래프 폴백은 최소 시간축 데이터로 렌더링이 항상 성립되게 한다.
const fallbackTrend: QueryTrendPoint[] = [
  {
    date: "2026-05-21",
    retrieval_count: 18,
    answer_count: 11,
    zero_result_count: 2,
    avg_latency_ms: 144,
  },
];

// 조회 모드와 답변 모드에 따라 answer/citation 블록 존재를 맞춰 상세 패널 분기를 안정화한다.
function fallbackQueryDetail(workspaceId: string, queryId: string): QueryDetailResponse {
  const query = fallbackQueries.find((item) => item.id === queryId) ?? {
    ...fallbackQueries[0],
    id: queryId,
    workspace_id: workspaceId,
  };
  const result = fallbackResults(personas[0])[0];
  return {
    query,
    retrieval_results: result
      ? [
          {
            rank: result.rank,
            chunk_id: result.chunk_id,
            document_id: result.document_id,
            title: result.title,
            source_uri: result.source_uri,
            score: result.score,
            access_reason: result.access_reason,
          },
        ]
      : [],
    answer:
      query.mode === "answer"
        ? {
            answer: result ? `제공된 근거 기준으로 답변합니다. ${result.text}` : null,
            refusal_reason: result ? null : "insufficient_evidence",
            provider: "fake",
            token_count: result ? 42 : 1,
            estimated_cost_usd: 0,
            latency_ms: query.latency_ms,
          }
        : null,
    citations:
      query.mode === "answer" && result
        ? [
            {
              rank: result.rank,
              chunk_id: result.chunk_id,
              document_id: result.document_id,
              title: result.title,
              source_uri: result.source_uri,
              quote: result.text,
              score: result.score,
            },
          ]
        : [],
  };
}

// 상위 근거 문서 폴백은 근거 테이블이 빈 값이 되지 않게 한다.
const fallbackTopEvidence: TopEvidenceItem[] = [
  {
    document_id: "doc_2",
    title: "Security Incident Manual",
    source_uri: "policy://security-incident",
    retrieval_count: 12,
    citation_count: 8,
    avg_score: 0.88,
  },
  {
    document_id: "doc_3",
    title: "Finance Reimbursement Policy",
    source_uri: "policy://finance-reimbursement",
    retrieval_count: 7,
    citation_count: 4,
    avg_score: 0.81,
  },
];

// 평가 폴백은 golden demo 기준 지표를 표시할 때 기본 레퍼런스 행위를 보장한다.
const fallbackEvalRun: EvalRun = {
  id: "eval_golden-demo_fake",
  workspace_id: "acme",
  dataset_id: "golden-demo",
  provider: "fake",
  case_count: 3,
  retrieval_hit_rate: 1,
  citation_coverage: 1,
  created_at: "2026-05-21T09:00:00+09:00",
  cases: [
    {
      case_id: "security-incident",
      question: "security incident evidence",
      user_id: "mina-security",
      expected_document_ids: ["doc_2"],
      retrieved_document_ids: ["doc_2"],
      citation_document_ids: ["doc_2"],
      retrieval_hit: true,
      citation_covered: true,
    },
  ],
};

// 답변 폴백은 검색 결과 존재 시 근거 항목을 최소 1개 붙여 답변 패널을 보완한다.
function fallbackAnswer(persona: Persona, query: string): AnswerResponse {
  const result = fallbackResults(persona)[0];
  if (!result) {
    return {
      query,
      answer: null,
      citations: [],
      refusal_reason: "insufficient_evidence",
      provider: "fake",
      token_count: 1,
      estimated_cost_usd: 0,
      latency_ms: 0,
      retrieved_count: 0,
    };
  }

  return {
    query,
    answer: `제공된 근거 기준으로 답변합니다. ${result.text}`,
    citations: [
      {
        rank: result.rank,
        chunk_id: result.chunk_id,
        document_id: result.document_id,
        title: result.title,
        source_uri: result.source_uri,
        quote: result.text,
        score: result.score,
      },
    ],
    refusal_reason: null,
    provider: "fake",
    token_count: 42,
    estimated_cost_usd: 0,
    latency_ms: 0,
    retrieved_count: 1,
  };
}

// 데모 모드에서 부서별 결과 분기 예시를 유지해 권한 기반 접근 차이를 확인한다.
function fallbackResults(persona: Persona): RetrievalResult[] {
  if (persona.departmentIds.includes("finance")) {
    return [
      {
        rank: 1,
        chunk_id: "demo-finance",
        document_id: "demo-finance-doc",
        workspace_id: "acme",
        title: "Finance Reimbursement Policy",
        source_uri: "policy://finance-reimbursement",
        chunk_index: 0,
        text: "식대 정산 기준은 영수증 제출과 프로젝트 코드 입력을 포함합니다.",
        score: 0.84,
        visibility: "department",
        department_ids: ["finance"],
        access_reason: "department_match",
      },
    ];
  }

  return [
    {
      rank: 1,
      chunk_id: "demo-security",
      document_id: "demo-security-doc",
      workspace_id: "acme",
      title: "Security Incident Manual",
      source_uri: "policy://security-incident",
      chunk_index: 0,
      text: "보안 사고 발생 시 즉시 Security on-call 채널에 알리고 incident commander를 지정합니다.",
      score: 0.88,
      visibility: "department",
      department_ids: ["security"],
      access_reason: "department_match",
    },
  ];
}
