import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { ProductImage, UploadedImage } from '../../../../shared/common.model';
import { CommonService } from '../../../../shared/common.service';
import { upload } from '@imagekit/angular';
import { firstValueFrom } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

// [ADDED] Typed media payload matching the product API contract
export interface ProductMediaPayload {
  primaryImageUrl: string;
  galleryImages: UploadedImage[];
}

@Component({
  imports: [...SHARED_IMPORTS],
  standalone: true,
  selector: 'app-product-image-upload',
  styleUrl: './product-image-upload.css',
  templateUrl: './product-image-upload.html',
})
export class ProductImageUpload implements OnDestroy {

  private toast = inject(ToastrService);
  private imageKitService = inject(CommonService);
  readonly maxFileSize = 5 * 1024 * 1024;
  readonly maxImages = 8;
  readonly images = signal<ProductImage[]>([]);
  readonly uploading = signal(false);
  readonly dragOver = signal(false);

  readonly uploadedImages = computed(() =>
    this.images().filter(image => image.status === 'uploaded')
  );

  readonly totalImages = computed(() =>
    this.images().length
  );

  // [ADDED] Enables "Upload Images" and blocks submit when new/failed files remain
  readonly hasPendingUploads = computed(() =>
    this.images().some(
      (image) => image.status === 'selected' || image.status === 'failed'
    )
  );

  // [ADDED] Hydrates existing ImageKit images when editing a product
  loadExistingImages(media?: {
    primaryImageUrl?: string;
    galleryImages?: Array<{
      fileId?: string;
      url: string;
      name: string;
      isPrimary?: boolean;
      displayOrder?: number;
    }>;
  }): void {
    this.clearBlobUrls(this.images());

    const gallery = [...(media?.galleryImages ?? [])].sort(
      (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
    );

    if (!gallery.length && media?.primaryImageUrl) {
      gallery.push({
        fileId: undefined,
        url: media.primaryImageUrl,
        name: this.extractFileNameFromUrl(media.primaryImageUrl),
        isPrimary: true,
        displayOrder: 0,
      });
    }

    const mapped: ProductImage[] = gallery.slice(0, this.maxImages).map((item, idx) => {
      const isPrimary =
        typeof item.isPrimary === 'boolean'
          ? item.isPrimary
          : item.url === media?.primaryImageUrl;

      const fileName = item.name || this.extractFileNameFromUrl(item.url);

      const existingResult: UploadedImage = {
        fileId: item.fileId,
        url: item.url,
        filePath: undefined,
        name: fileName,
        isPrimary,
        displayOrder: item.displayOrder ?? idx,
      };

      return {
        id: item.fileId || crypto.randomUUID(),
        fileName,
        previewUrl: item.url,
        progress: 100,
        status: 'uploaded',
        isPrimary,
        displayOrder: item.displayOrder ?? idx,
        isExisting: true,
        result: existingResult,
      };
    });

    if (mapped.length > 0 && !mapped.some((img) => img.isPrimary)) {
      mapped[0].isPrimary = true;
    }

    this.images.set(mapped);
  }

  // [ADDED] Clears images and revokes any local blob URLs
  resetImages(): void {
    this.clearBlobUrls(this.images());
    this.images.set([]);
  }

  private extractFileNameFromUrl(url: string): string {
    try {
      const clean = url.split('?')[0];
      return clean.substring(clean.lastIndexOf('/') + 1) || 'product-image';
    } catch {
      return 'product-image';
    }
  }

  // [ADDED] Guarded revokeObjectURL so ImageKit https URLs are never revoked
  private clearBlobUrls(items: ProductImage[]): void {
    for (const img of items) {
      if (img.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(img.previewUrl);
      }
    }
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    this.addFiles(Array.from(input.files));
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    this.addFiles(files);
  }

  private addFiles(files: File[]): void {
    const currentCount = this.images().length;
    const remaining = this.maxImages - currentCount;
    if (remaining <= 0) {
      this.toast.info(`Maximum ${this.maxImages} images allowed.`, '', {
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-bottom-center',
      });
      return;
    }

    const validImages: ProductImage[] = [];
    for (const file of files) {
      if (validImages.length >= remaining) {
        this.toast.info(`Maximum ${this.maxImages} images allowed.`, '', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        });
        break;
      }

      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        this.toast.error(`${file.name}: Only JPG, PNG and WebP are allowed.`, '', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        });
        continue;
      }

      if (file.size > this.maxFileSize) {
        this.toast.error(`${file.name}: Maximum file size is 5 MB.`, '', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        });
        continue;
      }

      validImages.push({
        id: crypto.randomUUID(),
        file,
        fileName: file.name,
        previewUrl: URL.createObjectURL(file),
        progress: 0,
        status: 'selected',
        displayOrder: currentCount + validImages.length, // [ADDED]
        isPrimary: currentCount === 0 && validImages.length === 0,
        isExisting: false,
      });

    }

    this.images.update(current => [
      ...current,
      ...validImages
    ]);
  }

  async uploadAll(): Promise<void> {
    if (this.uploading()) return;
    const pending = this.images().filter(
      image => image.status === 'selected' ||
        image.status === 'failed'
    );
    if (!pending.length) return;
    this.uploading.set(true);
    try {
      // Upload one file at a time.
      // Each upload gets fresh authentication parameters.
      for (const image of pending) {
        await this.uploadSingle(image);
      }
    } finally {
      this.uploading.set(false);
    }
  }

  private async uploadSingle(image: ProductImage): Promise<void> {

    if (!image.file) return;

    this.updateImage(image.id, {
      status: 'uploading',
      progress: 0,
      error: undefined
    });

    try {
      const auth = await firstValueFrom(
        this.imageKitService.getAuthentication()
      );
      const result = await upload({
        file: image.file,
        fileName: image.file.name,
        token: auth.token,
        signature: auth.signature,
        expire: auth.expire,
        publicKey: auth.publicKey,
        folder: '/erp/products/pending',
        useUniqueFileName: true,
        onProgress: (event) => {
          const progress = event.total > 0
            ? Math.round((event.loaded / event.total) * 100)
            : 0;
          this.updateImage(image.id, { progress });
        }
      });

      // const uploaded = result as unknown as UploadedImage;
      const uploaded: UploadedImage = {
        ...(result as unknown as UploadedImage),
        isPrimary: image.isPrimary,
        displayOrder: image.displayOrder,
      };

      this.updateImage(image.id, {
        status: 'uploaded',
        progress: 100,
        result: uploaded,
        error: undefined
      });

    } catch (error) {
      this.toast.error('Upload failed. Please retry.', '', {
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-bottom-center',
      });

      this.updateImage(image.id, {
        status: 'failed',
        error: 'Upload failed. Please retry.'
      });
    }
  }

  private updateImage(
    id: string,
    changes: Partial<ProductImage>
  ): void {
    this.images.update(current =>
      current.map(image =>
        image.id === id
          ? { ...image, ...changes }
          : image
      )
    );
  }

  setPrimary(id: string): void {
    this.images.update(current =>
      current.map(image => ({
        ...image,
        isPrimary: image.id === id
      }))
    );
  }

  removeImage(id: string): void {
    const image = this.images().find(item => item.id === id);
    if (!image) return;
    if (image.status === 'uploading') {
      this.toast.info('Wait for the upload to finish before removing this image.', '', {
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-bottom-center',
      });
      return;
    }

    // URL.revokeObjectURL(image.previewUrl);
    // this.images.update(current =>
    //   current.filter(item => item.id !== id)
    // );

    // const remaining = this.images();
    // if (remaining.length && !remaining.some(item => item.isPrimary)) {
    //   this.setPrimary(remaining[0].id);
    // }

    // [CHANGED] Only revoke local blob URLs
    if (image.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(image.previewUrl);
    }

    // [CHANGED] Reassign primary if removed and recalculate displayOrder
    const remaining = this.images().filter((item) => item.id !== id);
    if (remaining.length && !remaining.some((item) => item.isPrimary)) {
      remaining[0] = { ...remaining[0], isPrimary: true };
    }

    this.images.set(
      remaining.map((item, idx) => ({ ...item, displayOrder: idx }))
    );
  }

  // [ADDED] Builds final media payload with updated isPrimary & displayOrder
  getMediaPayload(): ProductMediaPayload | null {
    const current = this.images();
    if (!current.length) return null;

    if (current.some((img) => img.status !== 'uploaded' || !img.result?.url)) {
      return null;
    }

    const galleryImages: UploadedImage[] = current.map((img, index) => ({
      fileId: img.result!.fileId,
      url: img.result!.url,
      filePath: img.result!.filePath,
      size: img.file?.size ?? img.result!.size,
      name: img.result!.name || img.fileName || `image-${index + 1}`,
      isPrimary: img.isPrimary,
      displayOrder: index,
    }));

    const primary =
      galleryImages.find((img) => img.isPrimary) ?? galleryImages[0];

    return {
      primaryImageUrl: primary.url ?? '',
      galleryImages,
    };
  }

  getUploadedImageData(): UploadedImage[] {
    return this.uploadedImages()
      .filter(image => image.result)
      .map(image => image.result!);
  }

  getPrimaryImage(): UploadedImage | undefined {
    const primary = this.images().find(
      image => image.isPrimary && image.status === 'uploaded'
    );
    return primary?.result;
  }

  ngOnDestroy(): void {
    // this.images().forEach(image =>
    //   URL.revokeObjectURL(image.previewUrl)
    // );

    this.clearBlobUrls(this.images());

  }

}