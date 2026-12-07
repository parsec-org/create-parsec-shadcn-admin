import type { Column, ReactTable, RowData } from '@tanstack/react-table'

import type { tableFeatures } from './table-features'

/** 表格实例与列的类型别名：统一绑定本项目启用的 features */
export type DataTableFeatures = typeof tableFeatures
export type DataTableTable<TData extends RowData> = ReactTable<DataTableFeatures, TData>
export type DataTableColumn<TData extends RowData, TValue = unknown> = Column<
  DataTableFeatures,
  TData,
  TValue
>
