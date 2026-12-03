import { buildKeywordTopUpPrompt } from '../services/prompts'
import type { Listing, SimilarResearch, SourceInfo } from '../types'
function source(over: Partial<SourceInfo> = {}): SourceInfo {
  return {
    sourceTitle: '304不锈钢保温杯 20oz', sourceUrl: 'https://detail.1688.com/offer/123.html',
    description: '材质：304不锈钢，容量：20oz', sourceKeywords: [], amazonTitle: '',
    priceCny: 12, priceMaxCny: null, moq: 50, supplier: '', altSuppliers: '',
    materialCn: '304不锈钢', colorsCn: '黑色/白色', sizeCn: '20oz', weightG: 300,
    cartonLCm: 40, cartonWCm: 30, cartonHCm: 25, pcsPerCarton: 60, cartonGwKg: 12,
    images: [], category: '', notes: '', ...over,
  }
}
const used: Partial<Listing> = {
  title: 'Stainless Steel Insulated Tumbler',
  summary: 'Double wall tumbler for office commutes. Rush service is available',
  description: 'A durable insulated tumbler for office and travel.',
  keywords: ['Insulated Tumbler', 'Vacuum Flask'], category: 'Bottles-Insulated',
  categories: ['Bottles-Insulated'], typeOfProduct: 'Drinkware',
  material: 'Stainless Steel', materials: ['Stainless Steel'],
}
const similar: SimilarResearch = {
  asiSearchTerms: ['travel tumbler', 'insulated cup'], amazonSearchTerms: ['vacuum insulated tumbler'],
  likelyAsins: [], competingBrands: [], amazonItems: [], referenceTitles: [], asiItems: [],
  matched: 0, matchTokens: [], relevanceNote: '', note: '', visualCategory: '', confidence: '',
} as unknown as SimilarResearch
describe('关键词补词提示词：五维度 + 完整词组去重', () => {
  it('包含五大维度与完整词组去重规则', () => {
    const { system } = buildKeywordTopUpPrompt({ source: source(), listing: used, similar, used: used.keywords ?? [], need: 28 })
    expect(system).toContain('FIVE-DIMENSION REVIEW')
    for (const d of ['Product names & alternative terms','Functions & performance','Materials & construction','Usage scenarios','Promotional & purchasing applications']) expect(system).toContain(d)
    expect(system).toContain('Complete phrase is the unit')
    expect(system).toContain('Shared words across phrases are allowed')
    expect(system).toContain('30 is a maximum, not a quota')
    expect(system).not.toContain('WORD-LEVEL GLOBAL UNIQUENESS')
    expect(system).not.toContain('EXACTLY 28 new groups')
  })
  it('只把已存在的完整短语作为重复检查对象', () => {
    const { user } = buildKeywordTopUpPrompt({ source: source(), listing: used, similar, used: used.keywords ?? [], need: 28 })
    expect(user).toContain('ALREADY ACCEPTED COMPLETE PHRASES (2')
    expect(user).toContain('Insulated Tumbler')
    expect(user).toContain('Vacuum Flask')
    expect(user).not.toContain('USED WORDS')
  })
  it('把 ASI 和 Amazon 市场词作为候选，不声称是 ASI 搜索量证明', () => {
    const { user } = buildKeywordTopUpPrompt({ source: source(), listing: used, similar, used: used.keywords ?? [], need: 1 })
    expect(user).toContain('MARKET RESEARCH CANDIDATES')
    expect(user).toContain('travel tumbler')
    expect(user).toContain('vacuum insulated tumbler')
    expect(user).toContain('not proof of ASI demand')
  })
  it('禁止物流和服务承诺词', () => {
    const { system } = buildKeywordTopUpPrompt({ source: source(), listing: used, used: ['Insulated Tumbler'], need: 1 })
    expect(system).toMatch(/shipping, freight, sampling, lead-time, MOQ/i)
  })
})
