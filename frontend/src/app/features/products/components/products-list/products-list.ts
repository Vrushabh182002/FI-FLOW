import { forkJoin } from 'rxjs';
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
import { ProductDetailsPage } from '../product-details-page/product-details-page';
import { LookupItem, LookupMap } from '../../../../shared/common.model';

@Component({
  imports: [...SHARED_IMPORTS, ProductsForm, CustomGrid, ProductDetailsPage],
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

  categoryList: any[] = [];
  subwayCategoryList: any[] = [];
  regularCategoryList: any[] = [];
  seriesList: any[] = [];
  statusList: any[] = [];
  surfaceFinishList: any[] = [];
  subwayFinishList: any[] = [];
  regularFinishList: any[] = [];

  rows: any[] = [];
  cols: any[] = [];

  addProduct = false;
  updateProduct = false;
  viewProductDetails = false;

  ngOnInit(): void {
    // this.setCols();
    this.loadProducts();

  }

  loadProducts() {
    forkJoin({
      cols: this.cmnService.getColumnsByTableId(SHARED_CONSTANTS.tableId.listProducts),
      rows: this.service.getAllProducts(),
      status: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.status),
      series: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.series),
      subwayCategories: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.subwaySeriesCategory),
      regularFinishes: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.regularFinish),
      subwayFinishes: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.subwayFinish),
      regularCategories: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.regularSeriesCategory),
    }).subscribe({
      next: (res) => {

        this.subwayCategoryList = res.subwayCategories;
        this.regularCategoryList = res.regularCategories;
        this.subwayFinishList = res.subwayFinishes;
        this.regularFinishList = res.regularFinishes;
        this.seriesList = res.series;
        this.statusList = res.status;

        const seriesMap: LookupMap = this.buildLookupMap(this.seriesList);
        const subwayCategoryMap: LookupMap = this.buildLookupMap(this.subwayCategoryList);
        const regularCategoryMap: LookupMap = this.buildLookupMap(this.regularCategoryList);
        const statusMap: LookupMap = this.buildLookupMap(this.statusList);
        const subwayFinishMap: LookupMap = this.buildLookupMap(this.subwayFinishList);
        const regularFinishMap: LookupMap = this.buildLookupMap(this.regularFinishList);

        this.cols = res.cols.lstOfColumns;
        this.rows = res.rows.map((row: any, index: number) => {
          const categoryId = row.basicInfo.category;
          const categoryName = subwayCategoryMap[categoryId] || regularCategoryMap[categoryId] || '-';
          const seriesId = row.basicInfo.series;
          const seriesName = seriesMap[seriesId] || '-';
          const statusId = row.basicInfo.status;
          const statusName = statusMap[statusId] || '-';
          const finishId = row.specifications.surfaceFinish;
          const finishName = subwayFinishMap[finishId] || regularFinishMap[finishId] || '-';

          return {
            categoryName,
            seriesName,
            statusName,
            finishName,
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
          }
        });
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
  finishList(finishList: any): LookupMap {
    throw new Error('Method not implemented.');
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
    this.viewProductDetails = false;
    this.selectedIndex = 0;
  }

  viewProduct(product: any): void {
    this.selectedProduct = product;
    this.addProduct = false;
    this.updateProduct = false;
    this.viewProductDetails = true;
    this.selectedIndex = 1;
    this.cdr.markForCheck();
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

  buildLookupMap(items: LookupItem[] = []): LookupMap {
    return items.reduce<LookupMap>((acc, item) => {
      acc[item.lookupId] = item.lookupName;
      return acc;
    }, {});
  }
}