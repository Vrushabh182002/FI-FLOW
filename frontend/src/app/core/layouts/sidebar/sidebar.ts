import { Component } from '@angular/core';
import { SHARED_IMPORTS } from '../../../shared/constants/shared-imports';

@Component({
  imports: [...SHARED_IMPORTS],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {}
