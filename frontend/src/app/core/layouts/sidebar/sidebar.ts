import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SHARED_IMPORTS } from '../../../shared/constants/shared-imports';

interface SidebarLink {
  label: string;
  route: string;
  icon: string;
}

@Component({
  imports: [...SHARED_IMPORTS],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})

export class Sidebar {

  @Input() isOpen = false;

  @Output() closed = new EventEmitter<void>();

  readonly navigationLinks: SidebarLink[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
    { label: 'Users', route: '/users/users-list', icon: 'people' },
    { label: 'Products', route: '/products/products-list', icon: 'inventory_2' },
    { label: 'Inventory', route: '/inventory', icon: 'warehouse' },
    { label: 'Suppliers', route: '/suppliers', icon: 'local_shipping' },
    { label: 'Orders', route: '/orders', icon: 'shopping_cart' },
    { label: 'Reports', route: '/reports', icon: 'analytics' },
  ];

  closeSidebar(): void {
    this.closed.emit();
  }
}
