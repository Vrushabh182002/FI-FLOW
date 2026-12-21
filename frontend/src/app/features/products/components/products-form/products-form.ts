import { Component, EventEmitter, Input, Output, OnInit, ViewChild, inject, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { ProductImageUpload } from '../product-image-upload/product-image-upload';
import { UploadedImage } from '../../../../shared/common.model';
import { CommonService } from '../../../../shared/common.service';
import { SHARED_CONSTANTS } from '../../../../shared/constants/shared-contants';
import { ToastrService } from 'ngx-toastr';
import { ConfirmDialogModel, CustomDialog } from '../../../../shared/components/custom-dialog/custom-dialog';
import { MatDialog } from '@angular/material/dialog';
import { ProductsService } from '../../products.service';
import { MatSelectChange } from '@angular/material/select';

@Component({
  selector: 'app-products-form',
  standalone: true,
  imports: [...SHARED_IMPORTS, ProductImageUpload],
  templateUrl: './products-form.html',
  styleUrl: './products-form.css',
})
export class ProductsForm implements OnInit, AfterViewInit {
  @Input() productData: any = null;
  @Input() save: boolean = true;
  @Output() closeTab = new EventEmitter<void>();
  @Output() productCreated = new EventEmitter<void>();
  @Output() productUpdated = new EventEmitter<void>();

  @ViewChild('imageUploadComponent') imageUploadComponent!: ProductImageUpload;

  constructor(public dialog: MatDialog) { }

  private fb = inject(FormBuilder);
  private cmnService = inject(CommonService);
  private productService = inject(ProductsService);
  private toast = inject(ToastrService);

  uploadedProductImages: UploadedImage[] = [];
  isSubmitting = false;

  // [ADDED] Buffers media until mat-tab mounts ViewChild on edit
  private viewReady = false;
  private pendingMediaToLoad: any = null;

  // Dropdown lists populated via forkJoin
  categoryList: any[] = [];
  subwayCategoryList: any[] = [];
  regularCategoryList: any[] = [];
  seriesList: any[] = [];
  statusList: any[] = [];
  surfaceFinishList: any[] = [];
  subwayFinishList: any[] = [];
  regularFinishList: any[] = [];
  // materialTypeList: any[] = [];

  productForm: FormGroup = this.fb.group({
    basicInfo: this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      code: ['', [Validators.required, Validators.maxLength(50)]],
      description: [null, [Validators.required, Validators.maxLength(500)]],
      category: [{ value: null, disabled: true }, Validators.required],
      series: [null, Validators.required],
      status: [null, Validators.required],
    }),
    specifications: this.fb.group({
      lengthMm: [null, [Validators.required, Validators.min(1)]],
      widthMm: [null, [Validators.required, Validators.min(1)]],
      thicknessMm: [null, [Validators.required, Validators.min(0.1)]],
      surfaceFinish: [{ value: null, disabled: true }, Validators.required],
      // materialType: [null, Validators.required],
      numberOfFaces: [null, [Validators.required, Validators.min(1)]],
      recommendedApplications: [null]
    }),
    packaging: this.fb.group({
      unitsPerBox: [null, [Validators.required, Validators.min(1)]],
      coveragePerBoxSqFt: [null, [Validators.required, Validators.min(0.1)]],
      weightPerBoxKg: [null, [Validators.required, Validators.min(0.1)]],
    })
  });

  ngOnInit(): void {
    this.loadDropdowns();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    if (this.pendingMediaToLoad) {
      this.imageUploadComponent?.loadExistingImages(this.pendingMediaToLoad);
      this.pendingMediaToLoad = null;
    }
  }

  loadDropdowns(): void {
    forkJoin({
      series: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.series),
      subwayCategories: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.subwaySeriesCategory),
      regularCategories: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.regularSeriesCategory),
      subwayFinishes: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.subwayFinish),
      regularFinishes: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.regularFinish),
      status: this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.status)
    }).subscribe({
      next: (res: any) => {
        this.subwayCategoryList = res.subwayCategories;
        this.regularCategoryList = res.regularCategories;
        this.subwayFinishList = res.subwayFinishes;
        this.regularFinishList = res.regularFinishes;
        this.seriesList = res.series;
        this.statusList = res.status;

        if (this.productData && !this.save) {
          this.loadProductData(this.productData);
        }
      },
      error: (error) => {
        this.toast.error('Unable to fetch form dropdowns', 'Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        });
      }
    });
  }

  // loadProductData(data: any): void {
  //   if (data) {
  //     this.productForm.patchValue({
  //       basicInfo: data.basicInfo,
  //       specifications: data.specifications,
  //       packaging: data.packaging
  //     });
  //   }
  // }

  loadProductData(data: any): void {
    if (!data) return;

    const seriesId = data.basicInfo?.series;
    const categoryControl = this.basicInfo.get('category');
    const finishControl = this.specifications.get('surfaceFinish');

    if (seriesId) {
      this.applySeriesDropdowns(seriesId);
      categoryControl?.enable();
      finishControl?.enable();
    }

    this.productForm.patchValue({
      basicInfo: data.basicInfo,
      specifications: data.specifications,
      packaging: data.packaging,
    });

    if (data.media) {
      if (this.viewReady && this.imageUploadComponent) {
        this.imageUploadComponent.loadExistingImages(data.media);
      } else {
        this.pendingMediaToLoad = data.media;
      }
    }
  }

  private applySeriesDropdowns(seriesId: any): void {
    const selectedSeries = this.seriesList.find((s) => s.lookupId === seriesId);
    if (selectedSeries?.lookupName?.toLowerCase().includes('subway')) {
      this.categoryList = this.subwayCategoryList;
      this.surfaceFinishList = this.subwayFinishList;
    } else {
      this.categoryList = this.regularCategoryList;
      this.surfaceFinishList = this.regularFinishList;
    }
  }

  onSeriesChange(event: MatSelectChange): void {
    const selectedSeriesId = event.value;
    const categoryControl = this.basicInfo.get('category');
    const surfaceFinishControl = this.specifications.get('surfaceFinish');

    // Reset category value whenever series changes
    categoryControl?.setValue(null);
    surfaceFinishControl?.setValue(null);

    if (selectedSeriesId) {
      this.applySeriesDropdowns(selectedSeriesId);
      categoryControl?.enable();
      surfaceFinishControl?.enable();
    } else {
      this.categoryList = [];
      this.surfaceFinishList = [];
      categoryControl?.disable();
      surfaceFinishControl?.disable();
    }
  }

  // Shorthand getters for clean form validation checks in your HTML template
  get basicInfo(): FormGroup {
    return this.productForm.get('basicInfo') as FormGroup;
  }

  get specifications(): FormGroup {
    return this.productForm.get('specifications') as FormGroup;
  }

  get packaging(): FormGroup {
    return this.productForm.get('packaging') as FormGroup;
  }

  onImagesUploaded(images: UploadedImage[]): void {
    this.uploadedProductImages = images;
    console.log('Uploaded product images:', images);
  }

  submitForm(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.toast.warning('Please correct the highlighted fields across tabs', 'Invalid Form', {
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-bottom-center',
      });
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    if (this.imageUploadComponent?.hasPendingUploads()) {
      this.toast.warning(
        'Please click "Upload Images" to finish uploading new images before saving.',
        'Pending Uploads',
        {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        }
      );
      return;
    }

    const formValues = this.productForm.getRawValue();
    // const primaryImage = this.imageUploadComponent?.getPrimaryImage();
    // const allUploadedImages = this.imageUploadComponent?.getUploadedImageData() || [];

    // [CHANGED] Use getMediaPayload() so existing + new images keep isPrimary and displayOrder
    const mediaPayload = this.imageUploadComponent?.getMediaPayload();

    if (!mediaPayload) {
      this.toast.warning(
        'Please upload at least one product image and select a primary image.',
        'Images Required',
        {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        }
      );
      return;
    }

    // if (allUploadedImages.length === 0 || !primaryImage) {
    //   this.toast.warning('Please upload at least one product image and select a primary image.', 'Images Required', {
    //     progressBar: true,
    //     progressAnimation: 'decreasing',
    //     positionClass: 'toast-bottom-center',
    //   });
    //   return;
    // }

    // const finalPayload = {
    //   ...formValues,
    //   media: {
    //     primaryImageUrl: primaryImage?.url ?? '',
    //     galleryImages: allUploadedImages.map(img => ({
    //       fileId: img.fileId,
    //       url: img.url,
    //       name: img.name
    //     }))
    //   }
    // };

    const finalPayload = {
      ...formValues,
      media: mediaPayload,
    };

    console.log('Final payload:', finalPayload);

    const dialogTitle = this.save ? 'Confirm Submit' : 'Confirm Update';
    const dialogMessage = this.save
      ? 'Are you sure you want to create this tile product?'
      : 'Are you sure you want to update this tile product?';

    const dialogRef = this.dialog.open(CustomDialog, {
      maxWidth: '500px',
      data: new ConfirmDialogModel(dialogTitle, dialogMessage)
    });

    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        this.isSubmitting = true;

        if (this.save) {
          this.productService.createProduct(finalPayload).subscribe({
            next: () => {
              this.toast.success('Product created successfully', 'Success', {
                progressBar: true,
                progressAnimation: 'decreasing',
                positionClass: 'toast-bottom-center',
              });
              this.productCreated.emit();
              this.isSubmitting = false;
              this.closeTab.emit();
            },
            error: (error) => {
              this.isSubmitting = false;
              this.toast.error(error.error?.message || 'Unable to create product', 'Error', {
                progressBar: true,
                progressAnimation: 'decreasing',
                positionClass: 'toast-bottom-center',
              });
            }
          });
        } else {
          this.productService.updateProductById(this.productData.id, finalPayload).subscribe({
            next: () => {
              this.toast.success('Product updated successfully', 'Success', {
                progressBar: true,
                progressAnimation: 'decreasing',
                positionClass: 'toast-bottom-center',
              });
              this.productUpdated.emit();
              this.isSubmitting = false;
              this.closeTab.emit();
            },
            error: (error) => {
              this.isSubmitting = false;
              this.toast.error(error.error?.message || 'Unable to update product', 'Error', {
                progressBar: true,
                progressAnimation: 'decreasing',
                positionClass: 'toast-bottom-center',
              });
            }
          });
        }
      }
    });
  }

  cancelForm(): void {
    const dialogRef = this.dialog.open(CustomDialog, {
      maxWidth: '500px',
      data: new ConfirmDialogModel('Confirm Cancel?', 'Are you sure you want to cancel?')
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        this.closeTab.emit();
      }
    });
  }
}