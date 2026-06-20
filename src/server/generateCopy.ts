import type { KnowledgeBaseEntry, KnowledgeBaseTemplate } from '../types/agent'

export type GenerateCopyRequest = {
  topic: string
  platform: string
  audience: string
  tone: string
  useWebSearch: string
  constraints: string
  knowledgeEntries: KnowledgeBaseEntry[]
  starterEntries: KnowledgeBaseEntry[]
  templates: KnowledgeBaseTemplate[]
}

export type GenerateCopyResult = {
  draft: string
  evidence: string[]
  suggestions: string[]
}

type GenerateOptions = {
  apiKey: string
  model?: string
  baseUrl?: string
  fetchImpl?: typeof fetch
}

export function buildPrompt(request: GenerateCopyRequest) {
  const knowledgeSummary = request.knowledgeEntries
    .map(
      (entry, index) =>
        `${index + 1}. ${entry.title} | ${entry.platform} | 主题:${entry.topicTags.join('、')} | 风格:${entry.styleTags.join('、')} | 使用提示:${entry.usageNote} | 提炼:${entry.takeaway}`,
    )
    .join('\n')

  const templateSummary = request.templates
    .map((template, index) => `${index + 1}. ${template.name}：${template.pattern}`)
    .join('\n')

  return [
    '你是一个中文内容写作助手。请严格输出 JSON，字段为 draft, evidence, suggestions。',
    `主题：${request.topic}`,
    `目标平台：${request.platform}`,
    `目标读者：${request.audience}`,
    `目标语气：${request.tone}`,
    `联网策略：${request.useWebSearch}`,
    `额外约束：${request.constraints}`,
    '知识库条目：',
    knowledgeSummary,
    '可复用模板：',
    templateSummary,
    '要求：',
    '1. draft 给出一版可直接修改的中文初稿。',
    '2. evidence 用数组列出本次用到的知识库依据或搜索策略判断。',
    '3. suggestions 用数组列出后续还能优化的方向。',
  ].join('\n')
}

function buildFallbackResult(request: GenerateCopyRequest): GenerateCopyResult {
  const firstEntry = request.knowledgeEntries[0]
  const firstTemplate = request.templates[0]

  return {
    draft: `${request.platform}草稿：围绕“${request.topic}”先给出明确判断，再结合${request.audience}最关心的场景展开。开头直接交代核心变化，中段拆解关键取舍，结尾回到${request.constraints}这条边界，让整篇既有信息量也保留个人判断。`,
    evidence: [
      `知识库：优先复用《${firstEntry?.title ?? '你的已保存案例'}》里的结构与语气。`,
      `模板：参考“${firstTemplate?.name ?? '你的写作模板'}”来组织开头与转场。`,
      `搜索策略：${request.useWebSearch}。当前先以知识库内容为主，缺事实时再补搜索。`,
    ],
    suggestions: [
      '补一段更具体的开头场景，减少抽象判断。',
      '增加一个真实取舍或失败教训，让文案更可信。',
      `最后一段再收束一次目标读者“${request.audience}”能直接带走的结论。`,
    ],
  }
}

function tryParseResult(content: string): GenerateCopyResult | null {
  try {
    const parsed = JSON.parse(content) as Partial<GenerateCopyResult>

    if (
      typeof parsed.draft === 'string' &&
      Array.isArray(parsed.evidence) &&
      Array.isArray(parsed.suggestions)
    ) {
      return {
        draft: parsed.draft,
        evidence: parsed.evidence.filter((item): item is string => typeof item === 'string'),
        suggestions: parsed.suggestions.filter((item): item is string => typeof item === 'string'),
      }
    }
  } catch {
    return null
  }

  return null
}

export async function generateCopyFromRequest(
  request: GenerateCopyRequest,
  options: GenerateOptions,
): Promise<GenerateCopyResult> {
  if (!options.apiKey) {
    throw new Error('OPENAI_API_KEY is not configured')
  }

  const fetchImpl = options.fetchImpl ?? fetch
  const baseUrl = (options.baseUrl ?? 'https://api.openai.com/v1').replace(/\/+$/, '')
  const response = await fetchImpl(`${baseUrl}/responses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${options.apiKey}`,
    },
    body: JSON.stringify({
      model: options.model || 'gpt-5.2',
      input: buildPrompt(request),
      text: {
        format: {
          type: 'json_schema',
          name: 'copy_result',
          schema: {
            type: 'object',
            additionalProperties: false,
            required: ['draft', 'evidence', 'suggestions'],
            properties: {
              draft: { type: 'string' },
              evidence: { type: 'array', items: { type: 'string' } },
              suggestions: { type: 'array', items: { type: 'string' } },
            },
          },
        },
      },
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    const errorDetail = errorBody ? `: ${errorBody}` : ''
    throw new Error(`OpenAI request failed with status ${response.status}${errorDetail}`)
  }

  const data = (await response.json()) as {
    output_text?: string
  }

  const parsed = tryParseResult(data.output_text ?? '')

  if (!parsed) {
    throw new Error('OpenAI returned an invalid response shape')
  }

  return parsed
}
