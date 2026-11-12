# Custom Grid Component

A reusable, standalone Angular data-grid component for displaying
tabular data with built-in searching, column sorting, column filtering,
pagination, row selection, custom cell templates, and row-level action
templates.

## Features

-   Configurable columns and row data.
-   Global search across the grid.
-   Column sorting in ascending and descending order.
-   Column filters with text, select, multi-select, number-range, and
    date-range types.
-   Clear an individual filter or all active filters.
-   Client-side pagination with first, previous, numbered, next, and
    last page controls.
-   Optional row selection and multi-selection.
-   Row-click event.
-   Custom cell templates.
-   Custom Actions column through an `ng-template`.
-   Optional sticky table header.
-   Loading and empty-record states.
-   Responsive table wrapper with horizontal scrolling on smaller
    screens.
-   Keyboard focus styles and reduced-motion support.

## Component information

  Property     Value
  ------------ ------------------------------
  Selector     `custom-grid`
  Class        `CustomGrid`
  Type         Standalone Angular component
  Template     `custom-grid.html`
  Stylesheet   `custom-grid.css`

The component imports the application's shared imports through
`SHARED_IMPORTS`.

## Files

A typical component folder contains:

``` text
custom-grid/
├── custom-grid.ts
├── custom-grid.html
├── custom-grid.css
└── custom-grid.interface.ts
```

## Installation / usage

Because `CustomGrid` is standalone, import it into the standalone
component that uses it.

``` ts
import { Component } from '@angular/core';
import { CustomGrid } from '../../shared/components/custom-grid/custom-grid';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CustomGrid],
  templateUrl: './users-list.html',
})
export class UsersList {
  // Grid configuration and data
}
```

Adjust the import path to match your project structure.

## Inputs

  ----------------------------------------------------------------------------
  Input               Type                           Default Description
  ------------------- ---------------- --------------------- -----------------
  `columns`           `GridColumn[]`                    `[]` Defines the
                                                             columns displayed
                                                             in the grid.

  `rows`              `any[]`                           `[]` Data displayed in
                                                             the grid. Each
                                                             row is an object
                                                             whose properties
                                                             match the
                                                             configured column
                                                             `field` values.

  `loading`           `boolean`                      `false` Displays the
                                                             loading state
                                                             instead of the
                                                             table while data
                                                             is loading.

  `pageSize`          `number`                          `10` Number of rows
                                                             displayed per
                                                             page.

  `selectable`        `boolean`                      `false` Displays a
                                                             selection
                                                             checkbox for each
                                                             row.

  `multiSelect`       `boolean`                      `false` Configures the
                                                             grid's
                                                             multi-selection
                                                             option.

  `stickyHeader`      `boolean`                       `true` Makes the table
                                                             header sticky.

  `searchable`        `boolean`                       `true` Shows or hides
                                                             the global search
                                                             field.

  `pagination`        `boolean`                       `true` Shows or hides
                                                             pagination
                                                             controls.

  `actionsTemplate`   `any` (template                    --- Supplies a custom
                      reference)                             template rendered
                                                             in an Actions
                                                             column for each
                                                             row.
  ----------------------------------------------------------------------------

## Outputs

  -------------------------------------------------------------------------------------------------
  Output                  Payload                                           Description
  ----------------------- ------------------------------------------------- -----------------------
  `rowClick`              `any`                                             Emits the clicked row
                                                                            object.

  `selectionChange`       `any[]`                                           Emits the selected row
                                                                            objects when selection
                                                                            changes.

  `sortChange`            `{ field: string; direction: 'asc' \| 'desc' }`   Emits the sorted column
                                                                            field and direction.

  `pageChange`            `number`                                          Emits the current page
                                                                            number when the page
                                                                            changes.

  `filterChange`          `any`                                             Emits filter
                                                                            information when
                                                                            filters change.
  -------------------------------------------------------------------------------------------------

## Grid column interface

The component uses the `GridColumn` interface.

``` ts
import { TemplateRef } from '@angular/core';

export type GridFilterType =
  | 'text'
  | 'select'
  | 'multi-select'
  | 'number'
  | 'date';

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
```

### Column properties

  -----------------------------------------------------------------------
  Property                Type                    Description
  ----------------------- ----------------------- -----------------------
  `field`                 `string`                Property name in each
                                                  row object.

  `header`                `string`                Text displayed in the
                                                  column header.

  `width`                 `string`                Optional CSS width for
                                                  the column, such as
                                                  `'150px'` or `'20%'`.

  `sortable`              `boolean`               Enables the sort
                                                  control for this
                                                  column.

  `hidden`                `boolean`               Hides the column when
                                                  `true`.

  `template`              `TemplateRef<any>`      Optional Angular
                                                  template used to render
                                                  the cell. The current
                                                  row is available as
                                                  `$implicit`.

  `filterable`            `boolean`               Enables the filter
                                                  control for this
                                                  column.

  `filterType`            `GridFilterType`        Selects the filter UI:
                                                  text, select,
                                                  multi-select, number,
                                                  or date.

  `filterOptions`         `any[]`                 Optional list of
                                                  options for select and
                                                  multi-select filters.
                                                  If omitted or empty,
                                                  the grid derives unique
                                                  non-empty values from
                                                  the row data for that
                                                  field.
  -----------------------------------------------------------------------

## Basic example

### Component TypeScript

``` ts
import { Component } from '@angular/core';
import { CustomGrid } from '../../shared/components/custom-grid/custom-grid';
import { GridColumn } from '../../shared/components/custom-grid/custom-grid.interface';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CustomGrid],
  templateUrl: './users-list.html',
})
export class UsersList {
  cols: GridColumn[] = [
    {
      field: 'name',
      header: 'Name',
      sortable: true,
      filterable: true,
      filterType: 'text',
    },
    {
      field: 'email',
      header: 'Email',
      sortable: true,
      filterable: true,
      filterType: 'text',
    },
    {
      field: 'role',
      header: 'Role',
      sortable: true,
      filterable: true,
      filterType: 'select',
      filterOptions: ['ADMIN', 'USER'],
    },
  ];

  rows = [
    {
      name: 'John Doe',
      email: 'john@example.com',
      role: 'ADMIN',
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'USER',
    },
  ];
}
```

### Component HTML

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  [pageSize]="5"
  [searchable]="true"
  [pagination]="true"
  [stickyHeader]="true"
></custom-grid>
```

## Search

Global search is enabled by default. Set `searchable` to `false` to hide
the search field.

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  [searchable]="true"
></custom-grid>
```

Typing in the search field invokes the grid's search operation and
refreshes the displayed rows.

## Sorting

Set `sortable: true` on a column to display its sort control.

``` ts
{
  field: 'name',
  header: 'Name',
  sortable: true,
}
```

Clicking the sort control changes the sort direction between ascending
and descending. The component also exposes `sortChange` with the field
and direction.

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  (sortChange)="onSortChange($event)"
></custom-grid>
```

``` ts
onSortChange(event: { field: string; direction: 'asc' | 'desc' }): void {
  console.log('Sort field:', event.field);
  console.log('Sort direction:', event.direction);
}
```

## Column filtering

Set `filterable: true` to show a filter control in the column header.
The filter type can be configured per column.

### Text filter

``` ts
{
  field: 'name',
  header: 'Name',
  filterable: true,
  filterType: 'text',
}
```

Matches rows using text entered by the user.

### Select filter

``` ts
{
  field: 'role',
  header: 'Role',
  filterable: true,
  filterType: 'select',
  filterOptions: ['ADMIN', 'USER'],
}
```

Displays a single-select dropdown. If `filterOptions` is not supplied,
unique non-empty values are collected from the row data.

### Multi-select filter

``` ts
{
  field: 'status',
  header: 'Status',
  filterable: true,
  filterType: 'multi-select',
  filterOptions: ['Active', 'Inactive', 'Pending'],
}
```

Displays checkboxes so more than one value can be selected.

### Number-range filter

``` ts
{
  field: 'amount',
  header: 'Amount',
  filterable: true,
  filterType: 'number',
}
```

Displays minimum and maximum number fields.

### Date-range filter

``` ts
{
  field: 'createdAt',
  header: 'Created Date',
  filterable: true,
  filterType: 'date',
}
```

Displays start and end date fields.

### Filter events

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  (filterChange)="onFilterChange($event)"
></custom-grid>
```

``` ts
onFilterChange(event: any): void {
  console.log('Filter changed:', event);
}
```

The grid also provides an individual Clear action in the filter panel
and a Clear filters control for all active filters.

## Pagination

Pagination is enabled by default. Use `pageSize` to configure how many
rows are displayed on each page.

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  [pagination]="true"
  [pageSize]="10"
  (pageChange)="onPageChange($event)"
></custom-grid>
```

``` ts
onPageChange(page: number): void {
  console.log('Current page:', page);
}
```

The pagination UI includes first, previous, numbered, next, and last
page controls. Set `pagination` to `false` to hide it.

## Row selection

Set `selectable` to `true` to display a checkbox column.

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  [selectable]="true"
  (selectionChange)="onSelectionChange($event)"
></custom-grid>
```

``` ts
onSelectionChange(selectedRows: any[]): void {
  console.log('Selected rows:', selectedRows);
}
```

The `multiSelect` input is also available to configure the grid's
multi-selection option.

## Row click

The grid emits the clicked row through `rowClick`.

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  (rowClick)="onRowClick($event)"
></custom-grid>
```

``` ts
onRowClick(row: any): void {
  console.log('Clicked row:', row);
}
```

## Custom cell templates

Use `GridColumn.template` when a cell needs custom rendering instead of
displaying `row[column.field]`.

The grid passes the current row as the template's `$implicit` value.

``` html
<ng-template #statusTemplate let-row>
  <span [class]="row.status === 'Active' ? 'status-success' : 'status-danger'">
    {{ row.status }}
  </span>
</ng-template>

<custom-grid
  [columns]="cols"
  [rows]="rows"
></custom-grid>
```

Configure the column with the template reference:

``` ts
{
  field: 'status',
  header: 'Status',
  template: statusTemplate,
}
```

The template reference must be available to the component that builds
the column configuration (for example, through `@ViewChild` or an
appropriate initialization pattern). The exact setup depends on where
the template is declared.

## Custom Actions column

Use `actionsTemplate` to add row-level actions such as View, Edit, and
Delete. When this input is provided, the grid automatically displays an
**Actions** header and renders the supplied template for each visible
row.

### HTML

``` html
<ng-template #userActions let-user>
  <button
    type="button"
    (click)="viewUser(user); $event.stopPropagation()"
  >
    View
  </button>

  <button
    type="button"
    (click)="editUser(user); $event.stopPropagation()"
  >
    Edit
  </button>

  <button
    type="button"
    (click)="deleteUser(user); $event.stopPropagation()"
  >
    Delete
  </button>
</ng-template>

<custom-grid
  [columns]="cols"
  [rows]="rows"
  [actionsTemplate]="userActions"
></custom-grid>
```

### TypeScript

``` ts
viewUser(user: any): void {
  console.log('View user:', user);
}

editUser(user: any): void {
  console.log('Edit user:', user);
}

deleteUser(user: any): void {
  console.log('Delete user:', user);
}
```

The row object is passed to the template as `$implicit`, which is why
`let-user` receives the current row.

`$event.stopPropagation()` prevents a click on an action button from
also triggering the grid's row-click event.

## Loading and empty states

Set `loading` while retrieving data.

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  [loading]="isLoading"
></custom-grid>
```

When `loading` is `true`, the grid displays `Loading...`. When loading
is complete and there are no filtered records, it displays
`No Records Found`.

## Sticky header

The header is sticky by default. Disable it when needed:

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  [stickyHeader]="false"
></custom-grid>
```

## Combined example with events

``` html
<custom-grid
  [columns]="cols"
  [rows]="rows"
  [loading]="isLoading"
  [pageSize]="5"
  [selectable]="true"
  [multiSelect]="true"
  [stickyHeader]="true"
  [searchable]="true"
  [pagination]="true"
  [actionsTemplate]="userActions"
  (rowClick)="onRowClick($event)"
  (selectionChange)="onSelectionChange($event)"
  (sortChange)="onSortChange($event)"
  (pageChange)="onPageChange($event)"
  (filterChange)="onFilterChange($event)"
></custom-grid>
```

## Styling and responsive behavior

The component stylesheet defines its own visual theme using CSS custom
properties on `:host`, including:

-   `--grid-primary`
-   `--grid-primary-hover`
-   `--grid-primary-light`
-   `--grid-border`
-   `--grid-header-bg`
-   `--grid-row-hover`
-   `--grid-selected-bg`
-   `--grid-text`
-   `--grid-text-secondary`

The table wrapper supports horizontal scrolling. At tablet and mobile
breakpoints, the toolbar and pagination controls adapt to narrower
layouts. The stylesheet also includes visible keyboard-focus outlines
and a reduced-motion media query.

## Important implementation notes

1.  **Data behavior:** The component maintains `filteredRows` and
    `pagedRows` internally and refreshes when its inputs change. Search,
    filters, sorting, and pagination are handled inside the grid
    component.
2.  **Client-side grid:** The documented implementation operates on the
    `rows` input in the component. The `pageChange` and `sortChange`
    outputs are notifications; they do not by themselves implement
    server-side paging or sorting.
3.  **Selection:** `selectionChange` emits selected row objects. The
    `selectable` and `multiSelect` inputs control the selection
    UI/behavior.
4.  **Custom templates:** Both column templates and the Actions template
    receive the current row as `$implicit`.
5.  **Shared imports:** Ensure `SHARED_IMPORTS` includes the Angular
    directives and forms support used by the grid template, including
    `ngTemplateOutlet` and `ngModel`, along with any Material modules
    used by the component.
6.  **Column fields:** Each `GridColumn.field` should match a property
    on the objects supplied through `rows`.

## Summary

`CustomGrid` provides a reusable table UI so feature components can
focus on preparing data and handling events rather than rebuilding
search, filtering, sorting, pagination, selection, and row actions for
every list screen.
