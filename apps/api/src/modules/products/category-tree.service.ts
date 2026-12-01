import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class CategoryTreeService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /** The category itself plus all of its descendants. */
  async getTreeIds(categoryId: number): Promise<number[]> {
    const rows: { id: number }[] = await this.dataSource.query(
      `WITH RECURSIVE cat_tree AS (
         SELECT id FROM categories WHERE id = $1
         UNION ALL
         SELECT c.id FROM categories c INNER JOIN cat_tree ct ON c."parentId" = ct.id
       )
       SELECT id FROM cat_tree`,
      [categoryId],
    );
    return rows.map((r) => Number(r.id));
  }

  /**
   * تعداد محصولات فعال هر فرزند مستقیمِ یک دسته، شامل تمام نوه‌های آن
   * (همان قاعده‌ای که لیست محصولات دسته با آن شمارش می‌شود).
   * خروجی: Map با کلید id فرزند و مقدار تعداد.
   */
  async countActiveProductsByDirectChild(
    parentId: number,
  ): Promise<Map<number, number>> {
    const rows: { childId: number; count: number }[] =
      await this.dataSource.query(
        `WITH RECURSIVE cat_tree AS (
           SELECT c.id, c.id AS "childId"
           FROM categories c
           WHERE c."parentId" = $1
           UNION ALL
           SELECT c.id, t."childId"
           FROM categories c INNER JOIN cat_tree t ON c."parentId" = t.id
         )
         SELECT t."childId" AS "childId", COUNT(p.id)::int AS "count"
         FROM cat_tree t
         LEFT JOIN products p
           ON p."categoryId" = t.id AND p."isAvailable" = true
         GROUP BY t."childId"`,
        [parentId],
      );
    return new Map(rows.map((r) => [Number(r.childId), Number(r.count)]));
  }
}
