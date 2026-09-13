import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatAutocomplete } from '@angular/material/autocomplete';
import { MatCard, MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatError, MatFormField, MatFormFieldModule } from '@angular/material/form-field';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatTab, MatTabGroup } from '@angular/material/tabs';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

export const SHARED_IMPORTS = [
  MatCard,
  MatCardModule,
  MatTab,
  MatTabGroup,
  MatError,
  MatFormField,
  MatFormFieldModule,
  MatSelectModule,
  MatSelect,
  MatDialogModule,
  MatAutocomplete,
  RouterLinkActive,
  RouterLink,
  RouterOutlet,
  FormsModule,
  ReactiveFormsModule,
  CommonModule,
] as const;