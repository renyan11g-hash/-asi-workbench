/**
 * Type of Product（ASI 一级大类）表：2026 新版 47 类。
 *
 * 这张表同时驱动：listing 生成提示词、QC 校验、详情页下拉框、ESP 导出 E 列。
 * 所以这里锁三件事：表本身没重复、每个都有中文名、旧值都能换算成新值。
 */

import {
  ASI_CATEGORIES,
  ASI_CATEGORY_ZH,
  LEGACY_ASI_CATEGORY_MAP,
  normalizeAsiCategory,
} from '../constants/asi'

describe('ASI_CATEGORIES（Type of Product）', () => {
  it('包含 2026 新版的关键大类', () => {
    for (const c of [
      'Apparel & Performance Wear',
      'Audio & Video Equipment',
      'Consumer Electronics',
      'Headwear',
      'Outerwear',
      'Luggage & Travel Gear',
      'Medical & First Aid',
      'Mobile & Computer Accessories',
      'Safety & Protective Equipment',
      'Tobacco & Cannabis Products',
      'Uniforms & Workwear',
    ]) {
      expect(ASI_CATEGORIES as readonly string[]).toContain(c)
    }
  })

  it('没有重复项', () => {
    expect(new Set(ASI_CATEGORIES).size).toBe(ASI_CATEGORIES.length)
  })

  it('每个大类都有中文名', () => {
    const missing = (ASI_CATEGORIES as readonly string[]).filter((c) => !ASI_CATEGORY_ZH[c])
    expect(missing).toEqual([])
  })

  it('旧版 28 类的值都能换算到当前表里的某一项', () => {
    for (const [from, to] of Object.entries(LEGACY_ASI_CATEGORY_MAP)) {
      expect(ASI_CATEGORIES as readonly string[]).toContain(to)
      expect(normalizeAsiCategory(from)).toBe(to)
    }
  })
})

describe('normalizeAsiCategory', () => {
  it('当前合法值原样返回', () => {
    expect(normalizeAsiCategory('Drinkware')).toBe('Drinkware')
  })

  it('大小写不同也能对上', () => {
    expect(normalizeAsiCategory('drinkware')).toBe('Drinkware')
    expect(normalizeAsiCategory('BAGS & TOTES')).toBe('Bags & Totes')
  })

  it('旧值换算成新值', () => {
    expect(normalizeAsiCategory('Bags & Luggage')).toBe('Bags & Totes')
    expect(normalizeAsiCategory('Caps & Hats')).toBe('Headwear')
    expect(normalizeAsiCategory('Electronics & Tech Products')).toBe('Consumer Electronics')
    expect(normalizeAsiCategory('Writing Instruments')).toBe('Office Supplies')
  })

  it('旧值大小写不同也能换算', () => {
    expect(normalizeAsiCategory('caps & hats')).toBe('Headwear')
  })

  it('空值与完全陌生的值', () => {
    expect(normalizeAsiCategory('')).toBe('')
    expect(normalizeAsiCategory('Totally Unknown Category')).toBe('Totally Unknown Category')
  })
})
