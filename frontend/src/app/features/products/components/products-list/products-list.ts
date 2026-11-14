import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { ProductsForm } from '../products-form/products-form';
import { CustomGrid } from '../../../../shared/components/custom-grid/custom-grid';
import { ToastrService } from 'ngx-toastr';
import { ProductsService } from '../../products.service';
import { AuthService } from '../../../../core/auth/auth-services';
import { MatDialog } from '@angular/material/dialog';

@Component({
  imports: [...SHARED_IMPORTS, ProductsForm, CustomGrid],
  standalone: true,
  selector: 'app-products-list',
  styleUrl: './products-list.css',
  templateUrl: './products-list.html',
})

export class ProductsList implements OnInit {

  constructor(public dialog: MatDialog) { }

  private service = inject(ProductsService);
  private cdr = inject(ChangeDetectorRef);
  private toast = inject(ToastrService);
  private authService = inject(AuthService);

  selectedIndex = 0;
  selectedProduct: any = null;

  rows: any[] = [];
  cols: any[] = [];

  addProduct = false;
  updateProduct = false;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.service.getAllProducts().subscribe({
      next: (res: any) => {
        this.rows = res.map((row: any, index: number) => ({
          sno: index + 1,
          ...row
        }));

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error(error);
        this.toast.error('Unable to load products', 'Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        });
      }
    });
  }

  openProductForm(): void {
    this.authService.checkAuth().subscribe({
      next: (res: any) => {
        const role = res.role?.[0]?.authority;
        if (role === 'SUPERADMIN') {
          this.addProduct = true;
          this.selectedIndex = 1;
          this.cdr.markForCheck();
        }
        else {
          this.toast.error(
            'You do not have permission to add products',
            'Unauthorized', {
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-bottom-center',
          }
          );
        }
      },
      error: () => {
        this.toast.error(
          'Unable to verify your permissions',
          'Authorization Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        }
        );
      }
    });
  }

  accessForm(): void {
    this.addProduct = false;
    this.updateProduct = false;
    this.selectedIndex = 0;
  }

  viewProduct(product: any): void {

  }

  editProduct(product: any): void {

  }

  deleteProduct(product: any): void {

  }

}