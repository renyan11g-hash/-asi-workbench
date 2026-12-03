import { applyQc } from '../services/workbench'
import type { Listing } from '../types'
const RUSH = 'Rush service is available'
function listing(over: Partial<Listing> = {}): Listing {
  return {
    title: 'Stainless Steel Insulated Tumbler 20oz',
    summary: `Double wall tumbler keeps drinks cold for hours. ${RUSH}`,
    description: 'A durable tumbler built for everyday commutes and office desks.',
    keywords: [], category: 'Bottles-Insulated', categories: ['Bottles-Insulated'],
    typeOfProduct: 'Drinkware', themes: ['Anniversary', 'Sustainable', 'Corporate', 'Camping', 'Outdoor'],
    material: 'Stainless Steel', materials: ['Stainless Steel'], colors: 'Black/White',
    colorChips: ['Black', 'White'], imprintMethods: ['Silkscreen', 'Unimprinted', 'Full Color'],
    productSizeInch: '8" H', productSizeCm: { l: 7, w: 7, h: 20 }, unitWeightLb: 0.66,
    cartonSizeInch: '16 x 12 x 10', cartonGwLb: 26, priceGrid: [], packaging: 'Poly bag',
    productionTime: '5-7 business days after proof approval', imprintArea: 'Front: 2" x 2"',
    warnings: [], titleZh: '', summaryZh: '', descriptionZh: '', keywordsZh: '', ...over,
  }
}
describe('关键词清洗：完整词组去重，不拆词、不补垃圾词', () => {
  it('保留共享单词但搜索意图不同的完整短语', () => {
    expect(applyQc(listing({ keywords: ['lunch box', 'lunch bag', 'heated lunch box', 'bento box', 'lunch containers'] })).keywords)
      .toEqual(['Lunch Box', 'Lunch Bag', 'Heated Lunch Box', 'Bento Box', 'Lunch Containers'])
  })
  it('只删除大小写/空格/单复数归一后的完整短语重复', () => {
    expect(applyQc(listing({ keywords: ['Power Bank', 'power bank', 'Power Banks', 'Portable Power Bank'] })).keywords)
      .toEqual(['Power Bank', 'Portable Power Bank'])
  })
  it('不同短语可以共享核心单词', () => {
    expect(applyQc(listing({ keywords: ['Portable Charger', 'Magnetic Power Bank', 'Travel Power Bank'] })).keywords)
      .toEqual(['Portable Charger', 'Magnetic Power Bank', 'Travel Power Bank'])
  })
  it('不足30组时不自动填充', () => {
    expect(applyQc(listing({ keywords: ['Insulated Bottle', 'Vacuum Flask'] })).keywords)
      .toEqual(['Insulated Bottle', 'Vacuum Flask'])
  })
  it('超长词组直接剔除，不截断成新词组', () => {
    expect(applyQc(listing({ keywords: ['Portable Charger With Built In Cable', 'Portable Charger'] })).keywords)
      .toEqual(['Portable Charger'])
  })
  it('只接受英文关键词并剔除品牌词', () => {
    expect(applyQc(listing({ keywords: ['Cargador Portatil', 'Disney Power Bank', 'Magnetic Power Bank'] })).keywords)
      .toEqual(['Magnetic Power Bank'])
  })
  it('最多保留30组', () => {
    expect(applyQc(listing({ keywords: Array.from({ length: 35 }, (_, i) => `Product Phrase ${i}`) })).keywords).toHaveLength(30)
  })
})
