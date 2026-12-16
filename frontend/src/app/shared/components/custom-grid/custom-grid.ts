import { Component, EventEmitter, HostListener, Input, Output, SimpleChanges } from '@angular/core';
import { SHARED_IMPORTS } from '../../constants/shared-imports';
import { GridColumn, GridFilterType } from './custom-grid.interface';

@Component({
  imports: [...SHARED_IMPORTS],
  standalone: true,
  selector: 'custom-grid',
  styleUrl: './custom-grid.css',
  templateUrl: './custom-grid.html',
})
export class CustomGrid {
  @Input() columns: GridColumn[] = [];
  @Input() rows: any[] = [];
  @Input() loading = false;
  @Input() pageSize = 10;
  @Input() selectable = false;
  @Input() multiSelect = false;
  @Input() stickyHeader = true;
  @Input() searchable = true;
  @Input() pagination = true;
  @Input() actionsTemplate: any;

  @Output() rowClick = new EventEmitter<any>();
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() sortChange = new EventEmitter<{ field: string; direction: 'asc' | 'desc' }>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() filterChange = new EventEmitter<any>();

  searchText = '';
  page = 1;
  sortField = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  filteredRows: any[] = [];
  pagedRows: any[] = [];
  selectedRows: any[] = [];
  activeFilterColumn = "";
  filters: Record<string, any> = {};
  filterDraft: Record<string, any> = {};
  previewImage: { src: string; alt: string; caption?: string } | null = null;
  private brokenImages = new Set<string>();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['rows']) {
      this.brokenImages.clear();
    }
    this.refresh();
  }

  ngOnInit(): void { }

  // Field & Image Helpers
  getFieldValue(row: any, field: string): any {
    if (!row || !field) {
      return undefined;
    }

    if (field in row) {
      return row[field];
    }

    return field.split('.').reduce((acc, part) => (acc !== null && acc !== undefined ? acc[part] : undefined), row);
  }

  getImageSrc(row: any, column: GridColumn): string {
    const key = this.getImageKey(row, column);
    const primary = this.getFieldValue(row, column.field);
    const fallback = column.imageFallback;

    if (primary && !this.brokenImages.has(key)) {
      return String(primary);
    }

    if (fallback && !this.brokenImages.has(`${key}::fallback`)) {
      return String(fallback);
    }

    return '';
  }

  getImageAlt(row: any, column: GridColumn): string {
    if (!column.imageAltField) {
      return column.header;
    }

    const altValue = this.getFieldValue(row, column.imageAltField);
    return altValue !== undefined && altValue !== null && altValue !== ''
      ? String(altValue)
      : column.header;
  }

  onImageError(event: Event, row: any, column: GridColumn): void {
    const img = event.target as HTMLImageElement | null;
    const key = this.getImageKey(row, column);
    const currentSrc = img?.getAttribute('src') || '';
    const fallback = column.imageFallback || '';

    if (fallback && currentSrc !== fallback && !this.brokenImages.has(`${key}::fallback`)) {
      this.brokenImages.add(key);
      if (img) {
        img.src = fallback;
      }
      return;
    }

    this.brokenImages.add(key);
    if (fallback) {
      this.brokenImages.add(`${key}::fallback`);
    }
  }

  openImagePreview(event: Event, row: any, column: GridColumn): void {
    event.stopPropagation();

    const src = this.getImageSrc(row, column);
    if (!src) {
      return;
    }

    const alt = this.getImageAlt(row, column);
    const caption = column.imageAltField ? this.getFieldValue(row, column.imageAltField) : undefined;

    this.previewImage = { src, alt, caption };
  }

  closeImagePreview(): void {
    this.previewImage = null;
  }

  onPreviewImageError(): void {
    this.closeImagePreview();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.previewImage) {
      this.closeImagePreview();
    }
  }

  private getImageKey(row: any, column: GridColumn): string {
    const rowId = row?.id ?? this.rows.indexOf(row);
    return `${rowId}::${column.field}`;
  }

  // =========================================================
  // Data
  // =========================================================

  refresh(): void {
    this.page = Math.min(this.page, this.totalPages || 1);

    this.applyAllFilters(false);
  }

  // =========================================================
  // Search
  // =========================================================

  search(resetPage = true): void {
    if (resetPage) {
      this.page = 1;
    }

    this.applyAllFilters(false);
  }

  // =========================================================
  // Filtering
  // =========================================================

  toggleFilter(column: GridColumn): void {
    if (!column.filterable) {
      return;
    }

    if (this.activeFilterColumn === column.field) {
      this.activeFilterColumn = "";
      return;
    }

    this.activeFilterColumn = column.field;

    this.filterDraft[column.field] = this.cloneFilterValue(
      this.filters[column.field],
      column,
    );
  }

  closeFilter(): void {
    this.activeFilterColumn = "";
  }

  getFilterType(column: GridColumn): GridFilterType {
    return column.filterType || "text";
  }

  getFilterOptions(column: GridColumn): any[] {
    if (column.filterOptions?.length) {
      return column.filterOptions;
    }

    const values = this.rows
      .map((row) => row[column.field])
      .filter((value) => value !== null && value !== undefined && value !== "");

    return [...new Set(values)];
  }

  setTextFilter(column: GridColumn, value: string): void {
    this.filterDraft[column.field] = value;
  }

  setSelectFilter(column: GridColumn, value: any): void {
    this.filterDraft[column.field] = value;
  }

  toggleMultiSelectFilter(column: GridColumn, value: any): void {
    const current = this.filterDraft[column.field] || [];

    const index = current.indexOf(value);

    if (index >= 0) {
      current.splice(index, 1);
    } else {
      current.push(value);
    }

    this.filterDraft[column.field] = [...current];
  }

  setNumberFilter(column: GridColumn, type: "min" | "max", value: any): void {
    const current = this.filterDraft[column.field] || {};

    this.filterDraft[column.field] = {
      ...current,
      [type]: value,
    };
  }

  setDateFilter(column: GridColumn, type: "from" | "to", value: string): void {
    const current = this.filterDraft[column.field] || {};

    this.filterDraft[column.field] = {
      ...current,
      [type]: value,
    };
  }

  applyFilter(column: GridColumn): void {
    const value = this.filterDraft[column.field];

    if (this.isEmptyFilter(value)) {
      delete this.filters[column.field];
    } else {
      this.filters[column.field] = this.cloneFilterValue(value, column);
    }

    this.activeFilterColumn = "";

    this.page = 1;

    this.applyAllFilters();

    this.filterChange.emit({
      ...this.filters,
    });
  }

  clearFilter(column: GridColumn): void {
    delete this.filters[column.field];

    delete this.filterDraft[column.field];

    this.activeFilterColumn = "";

    this.page = 1;

    this.applyAllFilters();

    this.filterChange.emit({
      ...this.filters,
    });
  }

  clearAllFilters(): void {
    this.filters = {};

    this.filterDraft = {};

    this.activeFilterColumn = "";

    this.page = 1;

    this.applyAllFilters();

    this.filterChange.emit({});
  }

  hasFilter(column: GridColumn): boolean {
    return !this.isEmptyFilter(this.filters[column.field]);
  }

  get activeFilterCount(): number {
    return Object.keys(this.filters).filter(
      (key) => !this.isEmptyFilter(this.filters[key]),
    ).length;
  }

  // =========================================================
  // Apply Search + Column Filters
  // =========================================================

  applyAllFilters(resetPage = true): void {
    if (resetPage) {
      this.page = 1;
    }

    let result = [...this.rows];


    // -------------------------------------------------------
    // Global search
    // -------------------------------------------------------

    const keyword = this.searchText.trim().toLowerCase();

    if (keyword) {
      result = result.filter((row) =>
        Object.values(row).some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(keyword),
        ),
      );
    }

    // -------------------------------------------------------
    // Column filters
    // -------------------------------------------------------

    for (const column of this.columns) {
      const filter = this.filters[column.field];

      if (column.hidden || !column.filterable || this.isEmptyFilter(filter)) {
        continue;
      }

      result = result.filter((row) =>
        this.matchesFilter(
          row[column.field],
          filter,
          this.getFilterType(column),
        ),
      );
    }

    if (this.sortField) {
      result = this.sortRows(result, this.sortField, this.sortDirection);
    }

    this.filteredRows = result;

    this.page = Math.min(this.page, this.totalPages || 1);

    this.paginate();
  }

  matchesFilter(value: any, filter: any, type: GridFilterType): boolean {
    // -------------------------------------------------------
    // Text
    // -------------------------------------------------------

    if (type === "text") {
      const rowValue = String(value ?? "").toLowerCase();

      const filterValue = String(filter ?? "")
        .trim()
        .toLowerCase();

      return rowValue.includes(filterValue);
    }

    // -------------------------------------------------------
    // Select
    // -------------------------------------------------------

    if (type === "select") {
      return String(value ?? "") === String(filter ?? "");
    }

    // -------------------------------------------------------
    // Multi Select
    // -------------------------------------------------------

    if (type === "multi-select") {
      if (!Array.isArray(filter) || !filter.length) {
        return true;
      }

      return filter.some(
        (selected: any) => String(selected) === String(value ?? ""),
      );
    }

    // -------------------------------------------------------
    // Number
    // -------------------------------------------------------

    if (type === "number") {
      const numericValue = Number(value);

      if (Number.isNaN(numericValue)) {
        return false;
      }

      const min = filter?.min !== "" ? Number(filter?.min) : null;

      const max = filter?.max !== "" ? Number(filter?.max) : null;

      if (min !== null && !Number.isNaN(min) && numericValue < min) {
        return false;
      }

      if (max !== null && !Number.isNaN(max) && numericValue > max) {
        return false;
      }

      return true;
    }

    // -------------------------------------------------------
    // Date
    // -------------------------------------------------------

    if (type === "date") {
      if (!value) {
        return false;
      }

      const rowDate = new Date(value).getTime();

      if (Number.isNaN(rowDate)) {
        return false;
      }

      if (filter?.from) {
        const from = new Date(filter.from).setHours(0, 0, 0, 0);

        if (rowDate < from) {
          return false;
        }
      }

      if (filter?.to) {
        const to = new Date(filter.to).setHours(23, 59, 59, 999);

        if (rowDate > to) {
          return false;
        }
      }

      return true;
    }

    return true;
  }

  // =========================================================
  // Sorting
  // =========================================================

  sort(column: GridColumn): void {
    if (!column.sortable) {
      return;
    }

    if (this.sortField === column.field) {
      this.sortDirection = this.sortDirection === "asc" ? "desc" : "asc";
    } else {
      this.sortField = column.field;

      this.sortDirection = "asc";
    }

    this.filteredRows = this.sortRows(this.filteredRows, this.sortField, this.sortDirection);

    this.page = 1;

    this.sortChange.emit({
      field: column.field,
      direction: this.sortDirection,
    });

    this.paginate();
  }

  private sortRows(rows: any[], field: string, direction: 'asc' | 'desc'): any[] {
    return [...rows].sort((a, b) => {
      const x = this.getFieldValue(a, field);
      const y = this.getFieldValue(b, field);

      if (x === null || x === undefined) {
        return 1;
      }

      if (y === null || y === undefined) {
        return -1;
      }

      if (x < y) {
        return direction === 'asc' ? -1 : 1;
      }

      if (x > y) {
        return direction === 'asc' ? 1 : -1;
      }

      return 0;
    });
  }

  // =========================================================
  // Pagination
  // =========================================================

  get totalPages(): number {
    if (!this.pagination || this.pageSize <= 0) {
      return 1;
    }

    return Math.ceil(this.filteredRows.length / this.pageSize);
  }

  get pageNumbers(): number[] {
    const total = this.totalPages;

    if (total <= 0) {
      return [];
    }

    // 5 or fewer pages:
    // show all
    if (total <= 5) {
      return Array.from({ length: total }, (_, index) => index + 1);
    }

    let start = this.page - 2;
    let end = this.page + 2;

    if (start < 1) {
      start = 1;
      end = 5;
    }

    if (end > total) {
      end = total;
      start = total - 4;
    }

    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) {
      return;
    }

    this.page = page;

    this.pageChange.emit(page);

    this.paginate();
  }

  firstPage(): void {
    this.changePage(1);
  }

  lastPage(): void {
    this.changePage(this.totalPages);
  }

  previousPage(): void {
    this.changePage(this.page - 1);
  }

  nextPage(): void {
    this.changePage(this.page + 1);
  }

  paginate(): void {
    if (!this.pagination) {
      this.pagedRows = [...this.filteredRows];

      return;
    }

    const start = (this.page - 1) * this.pageSize;

    this.pagedRows = this.filteredRows.slice(start, start + this.pageSize);
  }

  // =========================================================
  // Selection
  // =========================================================

  select(row: any): void {
    if (!this.selectable) {
      return;
    }

    if (!this.multiSelect) {
      this.selectedRows = [row];
    } else {
      const index = this.selectedRows.indexOf(row);

      if (index >= 0) {
        this.selectedRows.splice(index, 1);
      } else {
        this.selectedRows.push(row);
      }
    }

    this.selectionChange.emit([...this.selectedRows]);
  }

  isSelected(row: any): boolean {
    return this.selectedRows.includes(row);
  }

  // =========================================================
  // Helpers
  // =========================================================

  private isEmptyFilter(value: any): boolean {
    if (value === null || value === undefined || value === "") {
      return true;
    }

    if (Array.isArray(value)) {
      return value.length === 0;
    }

    if (typeof value === "object") {
      return Object.values(value).every(
        (item) => item === "" || item === null || item === undefined,
      );
    }

    return false;
  }

  private cloneFilterValue(value: any, column: GridColumn): any {
    if (value === null || value === undefined) {
      return this.getDefaultFilterValue(column);
    }

    if (Array.isArray(value)) {
      return [...value];
    }

    if (typeof value === "object") {
      return { ...value };
    }

    return value;
  }

  private getDefaultFilterValue(column: GridColumn): any {
    switch (this.getFilterType(column)) {
      case "multi-select":
        return [];

      case "number":
        return {
          min: "",
          max: "",
        };

      case "date":
        return {
          from: "",
          to: "",
        };

      default:
        return "";
    }
  }
}
