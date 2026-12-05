import { columnSizingFeature, columnVisibilityFeature, coreFeatures } from '@tanstack/table-core'

/** 表格启用的 features：核心 + 列宽（getSize）+ 列可见性（getVisibleCells） */
export const tableFeatures = {
  ...coreFeatures,
  columnSizingFeature,
  columnVisibilityFeature,
}
