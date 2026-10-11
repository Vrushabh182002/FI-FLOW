import { Component } from '@angular/core';
import { SHARED_IMPORTS } from '../../../shared/constants/shared-imports';

@Component({
  imports: [...SHARED_IMPORTS],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {}
