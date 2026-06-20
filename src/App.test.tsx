import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

function renderRoute(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  )
}

describe('bot workbench routes', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('shows the workbench homepage with the two primary agents', () => {
    renderRoute('/')

    expect(screen.getByRole('heading', { name: /私人机器人工作台/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /尊重型恋爱陪练机器人/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /爆款文案写作机器人/i })).toBeInTheDocument()
  })

  it('renders the romance bot detail page from configuration', () => {
    renderRoute('/agents/respectful-romance-coach')

    expect(screen.getByRole('heading', { name: /尊重型恋爱陪练机器人/i })).toBeInTheDocument()
    expect(screen.getByText(/尊重边界的聊天陪练/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /进入恋爱聊天工作区/i })).toHaveAttribute(
      'href',
      '/agents/respectful-romance-coach/start',
    )
  })

  it('renders the writing bot detail page with xiaohongshu and wechat coverage', () => {
    renderRoute('/agents/story-foundry-writer')

    expect(screen.getByRole('heading', { name: /爆款文案写作机器人/i })).toBeInTheDocument()
    expect(screen.getByText(/适合小红书与公众号的文案起稿与重写/i)).toBeInTheDocument()
    expect(
      screen.getByText(/把这个主题改写成一篇结构更顺的公众号文章/i),
    ).toBeInTheDocument()
  })

  it('renders a writing workspace with knowledge base guidance and learning templates', () => {
    renderRoute('/agents/story-foundry-writer/start')

    expect(
      screen.getByRole('heading', { name: /开始使用爆款文案写作机器人/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /建立你的文案知识库/i })).toBeInTheDocument()
    expect(
      screen.getByText(/保存你喜欢的文章，补上你的感悟，再把它们沉淀成可复用的写作模板/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /从你的知识库里提炼出的学习模板/i }),
    ).toBeInTheDocument()
  })

  it('lets the writing workspace save a knowledge entry with article notes and template insights', () => {
    renderRoute('/agents/story-foundry-writer/start')

    fireEvent.change(screen.getByLabelText(/文章标题/i), { target: { value: '雨城来信' } })
    fireEvent.change(screen.getByLabelText(/来源或链接/i), {
      target: { value: 'https://example.com/rainy-city' },
    })
    fireEvent.change(screen.getByLabelText(/^平台$/i), { target: { value: '小红书' } })
    fireEvent.change(screen.getByLabelText(/主题标签/i), { target: { value: '城市, 情绪' } })
    fireEvent.change(screen.getByLabelText(/风格标签/i), { target: { value: '画面感, 轻盈' } })
    fireEvent.change(screen.getByLabelText(/使用提示/i), {
      target: { value: '适合情绪观察类开头' },
    })
    fireEvent.change(screen.getByLabelText(/你为什么收藏它/i), {
      target: { value: '开头那一幕很安静，但一下就把人带进去了。' },
    })
    fireEvent.change(screen.getByLabelText(/你的感悟/i), {
      target: { value: '我喜欢它先写画面，再把情绪慢慢带出来，而不是一上来就讲道理。' },
    })
    fireEvent.change(screen.getByLabelText(/提炼出的模板/i), {
      target: { value: '先写一个具体画面，再顺势转入个人感受和认知。' },
    })
    fireEvent.click(screen.getByRole('button', { name: /保存到知识库/i }))

    expect(screen.getByRole('heading', { name: /^雨城来信$/i })).toBeInTheDocument()
    expect(screen.getAllByText(/^小红书$/i).length).toBeGreaterThan(1)
    expect(screen.getByText(/^城市$/i)).toBeInTheDocument()
    expect(screen.getAllByText(/^画面感$/i).length).toBeGreaterThan(1)
    expect(screen.getAllByText(/先写一个具体画面，再顺势转入个人感受和认知/i)).toHaveLength(2)
    expect(window.localStorage.getItem('story-foundry-knowledge-base')).toContain('雨城来信')
  })

  it('restores saved writing knowledge entries from local storage on reload', () => {
    window.localStorage.setItem(
      'story-foundry-knowledge-base',
      JSON.stringify([
        {
          id: 'entry-1',
          title: '深夜站台',
          source: '随手摘录',
          platform: '公众号',
          topicTags: ['通勤', '观察'],
          styleTags: ['克制', '叙事'],
          usageNote: '适合做城市观察类长文',
          reason: '标题一出来，那个场景就立住了。',
          reflection: '它先给人具体感，再慢慢抬到抽象层，所以读起来很稳。',
          takeaway: '第一段先用一个具体细节把读者带进场景。',
        },
      ]),
    )

    renderRoute('/agents/story-foundry-writer/start')

    expect(screen.getByRole('heading', { name: /^深夜站台$/i })).toBeInTheDocument()
    expect(screen.getAllByText(/第一段先用一个具体细节把读者带进场景/i)).toHaveLength(2)
  })

  it('generates copy and renders draft, evidence, and improvement suggestions', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        draft: '这里是一版公众号草稿。',
        evidence: ['知识库模板：先结论后展开', '参考文章：缓存改造复盘'],
        suggestions: ['补一段失败取舍', '把标题改得更具体'],
      }),
    } as Response)

    renderRoute('/agents/story-foundry-writer/start')

    fireEvent.change(screen.getByLabelText(/文章标题/i), { target: { value: '缓存改造复盘' } })
    fireEvent.change(screen.getByLabelText(/来源或链接/i), {
      target: { value: 'https://example.com/cache-review' },
    })
    fireEvent.change(screen.getByLabelText(/^平台$/i), { target: { value: '公众号' } })
    fireEvent.change(screen.getByLabelText(/主题标签/i), { target: { value: '缓存, 复盘' } })
    fireEvent.change(screen.getByLabelText(/风格标签/i), { target: { value: '务实, 解释型' } })
    fireEvent.change(screen.getByLabelText(/使用提示/i), {
      target: { value: '适合技术复盘' },
    })
    fireEvent.change(screen.getByLabelText(/你为什么收藏它/i), {
      target: { value: '结构清楚，适合作为技术总结模板。' },
    })
    fireEvent.change(screen.getByLabelText(/你的感悟/i), {
      target: { value: '先下结论再拆过程，读者更容易跟上。' },
    })
    fireEvent.change(screen.getByLabelText(/提炼出的模板/i), {
      target: { value: '结论先行，再按决策点展开。' },
    })
    fireEvent.click(screen.getByRole('button', { name: /保存到知识库/i }))

    fireEvent.change(screen.getByLabelText(/^主题$/i), {
      target: { value: '缓存改造复盘' },
    })
    fireEvent.change(screen.getByLabelText(/目标平台/i), {
      target: { value: '公众号' },
    })
    fireEvent.change(screen.getByLabelText(/目标读者/i), {
      target: { value: '后端工程师' },
    })
    fireEvent.change(screen.getByLabelText(/额外约束/i), {
      target: { value: '保留真实取舍' },
    })
    fireEvent.click(screen.getByRole('button', { name: /生成文案/i }))

    await waitFor(() =>
      expect(window.fetch).toHaveBeenCalledWith(
        '/api/generate-copy',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    expect(
      await screen.findByRole('heading', { name: /草稿内容/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/这里是一版公众号草稿。/i)).toBeInTheDocument()
    expect(screen.getByText(/知识库模板：先结论后展开/i)).toBeInTheDocument()
    expect(screen.getByText(/把标题改得更具体/i)).toBeInTheDocument()
  })

  it('shows a clear error when generating without any saved knowledge entries', async () => {
    renderRoute('/agents/story-foundry-writer/start')

    fireEvent.click(screen.getByRole('button', { name: /生成文案/i }))

    expect(
      await screen.findByText(/请先至少保存一条你自己的知识库条目，再生成文案/i),
    ).toBeInTheDocument()
  })
})
