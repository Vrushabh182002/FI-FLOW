import { TemplateRef } from '@angular/core';

export type GridFilterType = 'text' | 'select' | 'multi-select' | 'number' | 'date';
export type GridColumnType = 'text' | 'image' | 'number';

export interface GridColumn {
  field: string;
  header: string;

  type?: GridColumnType;
  width?: string;

  imageAltField?: string;
  imageFallback?: string;

  sortable?: boolean;
  hidden?: boolean;

  template?: TemplateRef<any>;

  filterable?: boolean;
  filterType?: GridFilterType;

  filterOptions?: any[];
}