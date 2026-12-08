import {
  columnFacetingFeature,
  columnFilteringFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  coreFeatures,
  createFacetedMinMaxValues,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures as defineTableFeatures,
} from '@tanstack/react-table'

/**
 * 表格启用的 features：核心 + 列宽 + 列显隐 + 列冻结 + 排序 + 筛选 + 全局过滤 + 分面 + 行选择 + 分页。
 * v9 必须同时提供行模型工厂与函数注册表，否则排序 / 筛选等行模型会回退为未处理的数据。
 */
export const tableFeatures = defineTableFeatures({
  ...coreFeatures,
  columnSizingFeature,
  columnVisibilityFeature,
  columnPinningFeature,
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  columnFacetingFeature,
  rowSelectionFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  facetedMinMaxValues: createFacetedMinMaxValues(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns,
  filterFns,
})
