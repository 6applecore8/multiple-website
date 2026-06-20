import { describe, expect, it, vi } from 'vitest'
import { buildPrompt, generateCopyFromRequest } from './generateCopy'

const request = {
  topic: 'cache redesign review',
  platform: 'wechat',
  audience: 'backend engineers',
  tone: 'pragmatic and explanatory',
  useWebSearch: 'only if needed',
  constraints: 'preserve the real tradeoffs',
  knowledgeEntries: [
    {
      id: 'entry-1',
      title: 'cache redesign review',
      source: 'internal notes',
      platform: 'wechat',
      topicTags: ['cache', 'performance'],
      styleTags: ['pragmatic', 'explanatory'],
      usageNote: 'Useful for long-form retrospectives',
      reason: 'The structure is complete',
      reflection: 'Lead with the conclusion, then unpack the tradeoffs',
      takeaway: 'Start with the conclusion, then expand by decision point',
    },
  ],
  starterEntries: [],
  templates: [
    {
      name: 'conclusion first',
      description: 'State the judgment before the breakdown',
      pattern: 'Open with the conclusion, then expand the decision points.',
    },
  ],
}

describe('generateCopy', () => {
  it('builds a prompt that includes task context and knowledge evidence', () => {
    const prompt = buildPrompt(request)

    expect(prompt).toContain(request.topic)
    expect(prompt).toContain('知识库条目')
    expect(prompt).toContain(request.knowledgeEntries[0].title)
    expect(prompt).toContain(request.templates[0].name)
  })

  it('fails clearly when no api key is configured', async () => {
    await expect(generateCopyFromRequest(request, { apiKey: '' })).rejects.toThrow(
      'OPENAI_API_KEY is not configured',
    )
  })

  it('uses the configured base url and preserves upstream error details', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      text: vi.fn().mockResolvedValue('proxy denied'),
    })

    await expect(
      generateCopyFromRequest(request, {
        apiKey: 'test-key',
        baseUrl: 'https://api.aixluv.com/v1',
        fetchImpl,
      }),
    ).rejects.toThrow('OpenAI request failed with status 403: proxy denied')

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.aixluv.com/v1/responses',
      expect.objectContaining({ method: 'POST' }),
    )
  })
})
