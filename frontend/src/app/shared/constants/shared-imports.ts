import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatAutocomplete } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCard, MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDivider } from '@angular/material/divider';
import { MatExpansionPanel } from '@angular/material/expansion';
import { MatError, MatFormField, MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSpinner } from '@angular/material/progress-spinner';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSlider } from '@angular/material/slider';
import { MatTab, MatTabGroup } from '@angular/material/tabs';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';

export const SHARED_IMPORTS = [
  NgSelectModule,
  
  MatCard,
  MatCardModule,

  MatTab,
  MatTabGroup,

  MatIcon,
  MatExpansionPanel,

  MatSlideToggle,
  MatSlider,

  MatError,
  MatFormField,
  MatFormFieldModule,
  MatSelectModule,
  MatSelect,
  MatDialogModule,
  MatAutocomplete,
  MatDivider,
  MatSpinner,
  
  MatButtonModule,
  MatInputModule,

  RouterLinkActive,
  RouterLink,
  RouterOutlet,

  FormsModule,
  ReactiveFormsModule,
  CommonModule,
] as const;