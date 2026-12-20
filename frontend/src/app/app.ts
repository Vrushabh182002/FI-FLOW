import { Component } from '@angular/core';
import { SHARED_IMPORTS } from './shared/constants/shared-imports';
import { GridColumn } from './shared/components/custom-grid/custom-grid.interface';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {

  // Custom Grid Events
  // onRowClick(row: any): void {
  //   console.log('Row clicked:', row);
  // }

  // onSelectionChange(rows: any[]): void {
  //   console.log('Selected rows:', rows);
  // }

  // onSortChange(event: { field: string; direction: 'asc' | 'desc' }): void {
  //   console.log('Sort changed:', event.field, event.direction);
  // }

  // onFilterChange(filters: any): void {
  //   console.log('Filters changed:', filters);
  // }

  // onPageChange(page: number): void {
  //   console.log('Page changed:', page);
  // }
  
}