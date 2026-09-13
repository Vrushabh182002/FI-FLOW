import { TemplateRef } from '@angular/core';

export type GridFilterType = 'text' | 'select' | 'multi-select' | 'number' | 'date';

export interface GridColumn {
  field: string;
  header: string;

  width?: string;

  sortable?: boolean;
  hidden?: boolean;

  template?: TemplateRef<any>;

  filterable?: boolean;
  filterType?: GridFilterType;

  filterOptions?: any[];
}