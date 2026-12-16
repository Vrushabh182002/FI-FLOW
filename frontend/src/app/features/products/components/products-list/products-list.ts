import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { ProductsForm } from '../products-form/products-form';
import { CustomGrid } from '../../../../shared/components/custom-grid/custom-grid';
import { ToastrService } from 'ngx-toastr';
import { ProductsService } from '../../products.service';
import { AuthService } from '../../../../core/auth/auth-services';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogModel, CustomDialog } from '../../../../shared/components/custom-dialog/custom-dialog';
import { SHARED_CONSTANTS } from '../../../../shared/constants/shared-contants';
import { CommonService } from '../../../../shared/common.service';
import { forkJoin } from 'rxjs';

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
  private cmnService = inject(CommonService);

  selectedIndex = 0;
  selectedProduct: any = null;

  rows: any[] = [];
  cols: any[] = [];

  addProduct = false;
  updateProduct = false;

  ngOnInit(): void {
    // this.setCols();
    this.loadProducts();

  }

  loadProducts() {
    forkJoin({
      cols: this.cmnService.getColumnsByTableId(SHARED_CONSTANTS.tableId.listProducts),
      rows: this.service.getAllProducts()
    }).subscribe({
      next: (res) => {
        this.cols = res.cols.lstOfColumns;
        this.rows = res.rows.map((row: any, index: number) => ({
          sno: index + 1,
          ...row,
          image: row.media.primaryImageUrl,
          code: row.code ?? row.basicInfo?.code ?? '-',
          name: row.name ?? row.basicInfo?.name ?? '-',
          dimensions: row.specifications
            ? `${row.specifications.lengthMm} × ${row.specifications.widthMm} mm`
            : '-',
          unitsPerBox: row.packaging?.unitsPerBox ?? '-',
          coveragePerBoxSqFt: row.packaging?.coveragePerBoxSqFt ?? '-',
        }));
        this.cdr.markForCheck();
      },
      error: (error) => {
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
    this.authService.checkAuth().subscribe({
      next: (res: any) => {
        const role = res.role?.[0]?.authority;
        if (role === 'SUPERADMIN') {
          this.updateProduct = true;
          this.selectedIndex = 1;
          this.selectedProduct = product;
          this.cdr.markForCheck();
        }
        else {
          this.toast.error(
            'You do not have permission to edit products',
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

  deleteProduct(product: any): void {
    this.authService.checkAuth().subscribe({
      next: (res: any) => {
        const role = res.role?.[0]?.authority;
        if (role === 'SUPERADMIN') {
          const dialogRef = this.dialog.open(CustomDialog, {
            maxWidth: '500px',
            data: new ConfirmDialogModel('Confirm Delete', 'Are you sure you want to delete this product?')
          });

          dialogRef.afterClosed().subscribe((res: any) => {
            if (res) {
              this.service.deleteProductById(product.id).subscribe({
                next: () => {
                  this.toast.success('Product deleted successfully', '', {
                    progressBar: true,
                    progressAnimation: 'decreasing',
                    positionClass: 'toast-bottom-center',
                  });
                  this.loadProducts();
                },
                error: (error) => {
                  this.toast.error('Unable to delete product', 'Error', {
                    progressBar: true,
                    progressAnimation: 'decreasing',
                    positionClass: 'toast-bottom-center',
                  });
                }
              });
            }
          });
        }
        else {
          this.toast.error(
            'You do not have permission to delete products',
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

  // setCols(): void {
  //   this.cols = [
  //     {
  //       field: 'sno',
  //       header: 'S.No',
  //       width: '50px',
  //       sortable: false,
  //       filter: false
  //     },
  //     {
  //       field: 'code',
  //       header: 'Code',
  //       width: '100px',
  //       sortable: true,
  //       filterable: true,
  //       filterType: 'text'
  //     },
  //     {
  //       type: 'image',
  //       field: 'image',
  //       header: 'Image',
  //       width: '120px',
  //       sortable: false,
  //       filter: false
  //     },
  //     {
  //       field: 'name',
  //       header: 'Name',
  //       width: '150px',
  //       sortable: true,
  //       filterable: true,
  //       filterType: 'text'
  //     },
  //     {
  //       field: 'dimensions',
  //       header: 'Size (L × W)',
  //       width: '150px',
  //       sortable: false,
  //       filterable: true,
  //       filterType: 'text'
  //     },
  //     {
  //       field: 'unitsPerBox',
  //       header: 'Units / Box',
  //       width: '50px',
  //       sortable: true,
  //       filterable: true,
  //       filterType: 'text'
  //     },
  //     {
  //       field: 'coveragePerBoxSqFt',
  //       header: 'Coverage (Sq. Ft.)',
  //       width: '50px',
  //       sortable: true,
  //       filterable: true,
  //       filterType: 'text'
  //     }
  //   ];
  // }

}