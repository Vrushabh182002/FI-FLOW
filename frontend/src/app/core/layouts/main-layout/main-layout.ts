import { Component } from '@angular/core';
import { Header } from '../header/header';
import { Footer } from '../footer/footer';
import { Sidebar } from '../sidebar/sidebar';
import { SHARED_IMPORTS } from '../../../shared/constants/shared-imports';

@Component({
  imports: [...SHARED_IMPORTS, Header, Footer, Sidebar],
  selector: 'app-main-layout',
  styleUrl: './main-layout.css',
  templateUrl: './main-layout.html',
})
export class MainLayout {}
