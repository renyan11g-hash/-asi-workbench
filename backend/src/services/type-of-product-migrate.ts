/**
 * Type of Product 迁移：旧版 28 类 → 新版 47 类。
 *
 * ASI 调整了 Type of Product 表（拆出 Consumer Electronics / Furniture / Headwear /
 * Outerwear / Luggage & Travel Gear 等）。历史 listing JSON 里存的还是旧值，
 * 不迁移的话：详情页下拉框选不中、QC 报「类别不合法」、导出到 ESP 可能被拒。
 *
 * 只改 listing.typeOfProduct 这一个字段，其它内容原样保留；解析失败的行直接跳过。
 */

import { db } from '../db'
import { normalizeAsiCategory } from '../constants/asi'

export function migrateTypeOfProduct(): { scanned: number; updated: number } {
  const rows = db
    .prepare("SELECT id, listing FROM products WHERE listing LIKE '%typeOfProduct%'")
    .all() as unknown as Array<{ id: string; listing: string }>

  let updated = 0
  for (const r of rows) {
    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(r.listing || '{}') as Record<string, unknown>
    } catch {
      continue
    }
    const current = typeof parsed.typeOfProduct === 'string' ? parsed.typeOfProduct : ''
    if (!current) continue
    const next = normalizeAsiCategory(current)
    if (!next || next === current) continue
    parsed.typeOfProduct = next
    db.prepare('UPDATE products SET listing = ? WHERE id = ?').run(JSON.stringify(parsed), r.id)
    updated += 1
  }
  return { scanned: rows.length, updated }
}
