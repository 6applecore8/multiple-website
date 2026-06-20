import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { KnowledgeBaseConfig, KnowledgeBaseEntry } from '../types/agent'

type WritingKnowledgeBaseProps = {
  config: KnowledgeBaseConfig
}

type EntryForm = {
  title: string
  source: string
  platform: string
  topicTags: string
  styleTags: string
  usageNote: string
  reason: string
  reflection: string
  takeaway: string
}

type WritingTaskForm = {
  topic: string
  platform: string
  audience: string
  tone: string
  useWebSearch: string
  constraints: string
}

type GenerationResult = {
  draft: string
  evidence: string[]
  suggestions: string[]
}

const initialEntryForm: EntryForm = {
  title: '',
  source: '',
  platform: '',
  topicTags: '',
  styleTags: '',
  usageNote: '',
  reason: '',
  reflection: '',
  takeaway: '',
}

const initialTaskForm: WritingTaskForm = {
  topic: '缓存改造复盘',
  platform: '公众号',
  audience: '后端工程师',
  tone: '务实解释',
  useWebSearch: '需要时补充',
  constraints: '保留真实取舍，避免空泛结论',
}

function normalizeList(value: string) {
  return value
    .split(/[，,]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function readStoredEntries(storageKey: string) {
  if (typeof window === 'undefined') {
    return []
  }

  const raw = window.localStorage.getItem(storageKey)

  if (!raw) {
    return []
  }

  try {
    const parsed = JSON.parse(raw)

    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.flatMap((entry) => {
      if (
        typeof entry?.id !== 'string' ||
        typeof entry?.title !== 'string' ||
        typeof entry?.source !== 'string' ||
        typeof entry?.reason !== 'string' ||
        typeof entry?.reflection !== 'string' ||
        typeof entry?.takeaway !== 'string'
      ) {
        return []
      }

      const topicTags = isStringArray(entry.topicTags)
        ? entry.topicTags
        : typeof entry.topicTags === 'string'
          ? normalizeList(entry.topicTags)
          : []

      const styleTags = isStringArray(entry.styleTags)
        ? entry.styleTags
        : typeof entry.styleTags === 'string'
          ? normalizeList(entry.styleTags)
          : []

      const normalized: KnowledgeBaseEntry = {
        id: entry.id,
        title: entry.title,
        source: entry.source,
        platform: typeof entry.platform === 'string' ? entry.platform : '未标注平台',
        topicTags,
        styleTags,
        usageNote: typeof entry.usageNote === 'string' ? entry.usageNote : '暂无使用提示',
        reason: entry.reason,
        reflection: entry.reflection,
        takeaway: entry.takeaway,
      }

      return [normalized]
    })
  } catch {
    return []
  }
}

export function WritingKnowledgeBase({ config }: WritingKnowledgeBaseProps) {
  const [entryForm, setEntryForm] = useState<EntryForm>(initialEntryForm)
  const [taskForm, setTaskForm] = useState<WritingTaskForm>(initialTaskForm)
  const [savedEntries, setSavedEntries] = useState<KnowledgeBaseEntry[]>(() =>
    readStoredEntries(config.storageKey),
  )
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationError, setGenerationError] = useState('')
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null)

  useEffect(() => {
    window.localStorage.setItem(config.storageKey, JSON.stringify(savedEntries))
  }, [config.storageKey, savedEntries])

  const allEntries = useMemo(
    () => [...savedEntries, ...config.starterEntries],
    [config.starterEntries, savedEntries],
  )

  const learnedTemplates = useMemo(
    () => [
      ...savedEntries.map((entry) => ({
        name: `${entry.title} 模板`,
        description: `${entry.platform} · ${entry.usageNote}`,
        pattern: entry.takeaway,
      })),
      ...config.starterTemplates,
    ],
    [config.starterTemplates, savedEntries],
  )

  const previewSections = useMemo(
    () => [
      {
        title: config.generationSections[0] ?? '草稿内容',
        body:
          taskForm.platform === '小红书'
            ? `先用一个贴近生活的切口带出${taskForm.topic}，让读者在前三句就看到场景和情绪，再顺势收束到可执行结论。`
            : `先给${taskForm.audience}一个明确判断，再按“问题背景、关键取舍、最终方法”展开${taskForm.topic}，保持${taskForm.tone}的节奏。`,
      },
      {
        title: config.generationSections[1] ?? '知识依据',
        body: `优先复用知识库里的${taskForm.platform}写法、${taskForm.tone}语气和已沉淀模板；需要时再补平台趋势与事实核验。`,
      },
      {
        title: config.generationSections[2] ?? '优化建议',
        body: `继续补充${taskForm.platform}案例，记录“${taskForm.constraints}”这类边界偏好，并把高质量反馈回灌到知识库。`,
      },
    ],
    [config.generationSections, taskForm],
  )

  const hasCustomEntries = savedEntries.length > 0

  function handleEntryChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target
    setEntryForm((current) => ({ ...current, [name]: value }))
  }

  function handleTaskChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target
    setTaskForm((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextEntry: KnowledgeBaseEntry = {
      id: `entry-${Date.now()}`,
      title: entryForm.title.trim(),
      source: entryForm.source.trim(),
      platform: entryForm.platform.trim(),
      topicTags: normalizeList(entryForm.topicTags),
      styleTags: normalizeList(entryForm.styleTags),
      usageNote: entryForm.usageNote.trim(),
      reason: entryForm.reason.trim(),
      reflection: entryForm.reflection.trim(),
      takeaway: entryForm.takeaway.trim(),
    }

    if (
      !nextEntry.title ||
      !nextEntry.source ||
      !nextEntry.platform ||
      nextEntry.topicTags.length === 0 ||
      nextEntry.styleTags.length === 0 ||
      !nextEntry.usageNote ||
      !nextEntry.reason ||
      !nextEntry.reflection ||
      !nextEntry.takeaway
    ) {
      return
    }

    setSavedEntries((current) => [nextEntry, ...current])
    setEntryForm(initialEntryForm)
  }

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setGenerationError('')

    if (savedEntries.length === 0) {
      setGenerationResult(null)
      setGenerationError('请先至少保存一条你自己的知识库条目，再生成文案。')
      return
    }

    setIsGenerating(true)

    try {
      const response = await fetch('/api/generate-copy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...taskForm,
          knowledgeEntries: savedEntries,
          starterEntries: config.starterEntries,
          templates: learnedTemplates,
        }),
      })

      const data = (await response.json()) as GenerationResult & { error?: string }

      if (!response.ok) {
        throw new Error(data.error || '生成失败，请稍后重试。')
      }

      setGenerationResult(data)
    } catch (error) {
      setGenerationResult(null)
      setGenerationError(
        error instanceof Error ? error.message : '生成失败，请稍后重试。',
      )
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <>
      <section className="panel-grid panel-grid--knowledge">
        <section className="panel panel--wide">
          <div className="section-heading">
            <p className="label">写作知识库</p>
            <h3 className="section-title">{config.title}</h3>
          </div>
          <p className="soft-copy">{config.description}</p>

          <form className="knowledge-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>文章标题</span>
              <input
                name="title"
                type="text"
                value={entryForm.title}
                onChange={handleEntryChange}
                placeholder="填入你想让机器人学习的文章、笔记或标题"
              />
            </label>

            <label className="field">
              <span>来源或链接</span>
              <input
                name="source"
                type="text"
                value={entryForm.source}
                onChange={handleEntryChange}
                placeholder="贴上链接、作者名，或记录你收藏它的来源"
              />
            </label>

            <div className="field-grid">
              <label className="field">
                <span>平台</span>
                <input
                  name="platform"
                  type="text"
                  value={entryForm.platform}
                  onChange={handleEntryChange}
                  placeholder="例如：小红书、公众号"
                />
              </label>

              <label className="field">
                <span>使用提示</span>
                <input
                  name="usageNote"
                  type="text"
                  value={entryForm.usageNote}
                  onChange={handleEntryChange}
                  placeholder="例如：适合复盘类长文"
                />
              </label>
            </div>

            <div className="field-grid">
              <label className="field">
                <span>主题标签</span>
                <input
                  name="topicTags"
                  type="text"
                  value={entryForm.topicTags}
                  onChange={handleEntryChange}
                  placeholder="用逗号分隔，例如：缓存, 性能"
                />
              </label>

              <label className="field">
                <span>风格标签</span>
                <input
                  name="styleTags"
                  type="text"
                  value={entryForm.styleTags}
                  onChange={handleEntryChange}
                  placeholder="用逗号分隔，例如：务实, 解释型"
                />
              </label>
            </div>

            <label className="field">
              <span>你为什么收藏它</span>
              <textarea
                name="reason"
                value={entryForm.reason}
                onChange={handleEntryChange}
                rows={3}
                placeholder="写下这篇内容最打动你的地方"
              />
            </label>

            <label className="field">
              <span>你的感悟</span>
              <textarea
                name="reflection"
                value={entryForm.reflection}
                onChange={handleEntryChange}
                rows={4}
                placeholder="记录你的理解、审美判断，或者这篇内容带给你的启发"
              />
            </label>

            <label className="field">
              <span>提炼出的模板</span>
              <textarea
                name="takeaway"
                value={entryForm.takeaway}
                onChange={handleEntryChange}
                rows={4}
                placeholder="把这篇文章总结成一个可重复调用的写作动作或模板"
              />
            </label>

            <button className="button" type="submit">
              保存到知识库
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="section-heading">
            <p className="label">机器人会学到什么</p>
            <h3 className="section-title">先沉淀你的风格，再决定怎么写。</h3>
          </div>
          <ul className="bullet-list">
            <li>支持平台维度沉淀：小红书和公众号可分别积累开头、节奏和篇幅偏好。</li>
            <li>每条知识都带主题标签、风格标签和使用提示，后续匹配更可解释。</li>
            <li>联网搜索只补事实和趋势，不替代你的知识库判断。</li>
          </ul>
        </section>
      </section>

      <section className="panel-grid">
        <section className="panel panel--wide">
          <div className="section-heading">
            <p className="label">写作任务</p>
            <h3 className="section-title">先把本次任务定清楚，再生成更像你的文案。</h3>
          </div>

          <form className="knowledge-form" onSubmit={handleGenerate}>
            <label className="field">
              <span>主题</span>
              <input
                name="topic"
                type="text"
                value={taskForm.topic}
                onChange={handleTaskChange}
                placeholder="例如：缓存改造复盘"
              />
            </label>

            <div className="field-grid">
              <label className="field">
                <span>目标平台</span>
                <select name="platform" value={taskForm.platform} onChange={handleTaskChange}>
                  {config.supportedPlatforms.map((platform) => (
                    <option key={platform} value={platform}>
                      {platform}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>目标语气</span>
                <select name="tone" value={taskForm.tone} onChange={handleTaskChange}>
                  {config.toneOptions.map((tone) => (
                    <option key={tone} value={tone}>
                      {tone}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field">
              <span>目标读者</span>
              <input
                name="audience"
                type="text"
                value={taskForm.audience}
                onChange={handleTaskChange}
                placeholder="例如：后端工程师、产品经理"
              />
            </label>

            <label className="field">
              <span>是否联网搜索</span>
              <select
                name="useWebSearch"
                value={taskForm.useWebSearch}
                onChange={handleTaskChange}
              >
                <option value="需要时补充">需要时补充</option>
                <option value="始终开启">始终开启</option>
                <option value="仅用知识库">仅用知识库</option>
              </select>
            </label>

            <label className="field">
              <span>额外约束</span>
              <textarea
                name="constraints"
                value={taskForm.constraints}
                onChange={handleTaskChange}
                rows={3}
                placeholder="例如：避免黑盒语气，保留真实取舍"
              />
            </label>

            {generationError ? <p className="form-error">{generationError}</p> : null}

            <button className="button" type="submit" disabled={isGenerating}>
              {isGenerating ? '生成中...' : '生成文案'}
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="section-heading">
            <p className="label">联网策略</p>
            <h3 className="section-title">知识库优先，搜索补充。</h3>
          </div>
          <ul className="bullet-list">
            {config.searchPolicy.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </section>

      <section className="panel-grid panel-grid--lower">
        <section className="panel">
          <div className="section-heading">
            <p className="label">已保存文章</p>
            <h3 className="section-title">先喂饱知识库，再让结果更像你。</h3>
          </div>
          {!hasCustomEntries ? <p className="soft-copy">{config.savedEmptyState}</p> : null}
          {allEntries.length === 0 ? (
            <p className="soft-copy">{config.emptyState}</p>
          ) : (
            <div className="knowledge-stack">
              {allEntries.map((entry) => (
                <article className="knowledge-card" key={entry.id}>
                  <div className="knowledge-card__header">
                    <h4>{entry.title}</h4>
                    <span className="chip">{entry.source}</span>
                  </div>
                  <div className="chip-row">
                    <span className="chip">{entry.platform}</span>
                    {entry.topicTags.map((tag) => (
                      <span className="chip" key={`${entry.id}-${tag}`}>
                        {tag}
                      </span>
                    ))}
                    {entry.styleTags.map((tag) => (
                      <span className="chip" key={`${entry.id}-style-${tag}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="knowledge-card__label">使用提示</p>
                  <p>{entry.usageNote}</p>
                  <p className="knowledge-card__label">收藏原因</p>
                  <p>{entry.reason}</p>
                  <p className="knowledge-card__label">你的感悟</p>
                  <p>{entry.reflection}</p>
                  <p className="knowledge-card__label">提炼出的模板</p>
                  <p>{entry.takeaway}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="section-heading">
            <p className="label">学习模板</p>
            <h3 className="section-title">从你的知识库里提炼出的学习模板。</h3>
          </div>
          <div className="template-stack">
            {learnedTemplates.map((template) => (
              <article className="template-card" key={`${template.name}-${template.pattern}`}>
                <h4>{template.name}</h4>
                <p className="soft-copy">{template.description}</p>
                <p>{template.pattern}</p>
              </article>
            ))}
          </div>
        </section>
      </section>

      <section className="panel-grid panel-grid--lower">
        {generationResult
          ? [
              {
                title: config.generationSections[0] ?? '草稿内容',
                body: generationResult.draft,
                list: null,
              },
              {
                title: config.generationSections[1] ?? '知识依据',
                body: '',
                list: generationResult.evidence,
              },
              {
                title: config.generationSections[2] ?? '优化建议',
                body: '',
                list: generationResult.suggestions,
              },
            ].map((section) => (
              <section className="panel" key={section.title}>
                <div className="section-heading">
                  <p className="label">生成结果</p>
                  <h3 className="section-title">{section.title}</h3>
                </div>
                {section.body ? <p className="soft-copy">{section.body}</p> : null}
                {section.list ? (
                  <ul className="bullet-list">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))
          : previewSections.map((section) => (
              <section className="panel" key={section.title}>
                <div className="section-heading">
                  <p className="label">生成结果预览</p>
                  <h3 className="section-title">{section.title}</h3>
                </div>
                <p className="soft-copy">{section.body}</p>
              </section>
            ))}
      </section>
    </>
  )
}
