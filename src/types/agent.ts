export type AccentTheme = {
  glow: string
  line: string
  panel: string
  chip: string
}

export type KnowledgeBaseEntry = {
  id: string
  title: string
  source: string
  platform: string
  topicTags: string[]
  styleTags: string[]
  usageNote: string
  reason: string
  reflection: string
  takeaway: string
}

export type KnowledgeBaseTemplate = {
  name: string
  description: string
  pattern: string
}

export type KnowledgeBaseConfig = {
  storageKey: string
  title: string
  description: string
  emptyState: string
  savedEmptyState: string
  generationSections: string[]
  starterEntries: KnowledgeBaseEntry[]
  starterTemplates: KnowledgeBaseTemplate[]
  supportedPlatforms: string[]
  toneOptions: string[]
  searchPolicy: string[]
}

export type Agent = {
  slug: string
  name: string
  tagline: string
  description: string
  category: string
  status: 'live' | 'coming-soon'
  tags: string[]
  idealFor: string[]
  sampleInputs: string[]
  capabilities: string[]
  limitations: string[]
  accentTheme: AccentTheme
  startCtaLabel: string
  openingPrompt: string
  outputPromise: string[]
  futureSurfaces: string[]
  knowledgeBase?: KnowledgeBaseConfig
}
