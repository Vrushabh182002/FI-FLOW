import { Component, computed, effect, input, output, signal } from '@angular/core';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';

type DetailTab = 'specs' | 'packaging' | 'media';

@Component({
  imports: [...SHARED_IMPORTS],
  standalone: true,
  selector: 'app-product-details-page',
  styleUrl: './product-details-page.css',
  templateUrl: './product-details-page.html',
})
export class ProductDetailsPage {

  productData = input.required<any>();

  closeTab = output<void>();
  editProduct = output<any>();
  deleteProduct = output<any>();

  activeTab = signal<DetailTab>('specs');
  selectedImageUrl = signal<string>('');
  isSwapping = signal<boolean>(false);

  sortedGallery = computed<any[]>(() => {
    const gallery = this.productData()?.media?.galleryImages;
    if (!Array.isArray(gallery) || !gallery.length) return [];
    return [...gallery].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  });

  activeImageUrl = computed(() => {
    return (
      this.selectedImageUrl() ||
      this.productData()?.media?.primaryImageUrl ||
      this.sortedGallery()[0]?.url ||
      ''
    );
  });

  formattedDimensions = computed(() => {
    const spec = this.productData()?.specifications;
    if (!spec) return '-';
    return `${spec.lengthMm} × ${spec.widthMm} mm`;
  });

  weightPerUnit = computed(() => {
    const pkg = this.productData()?.packaging;
    if (!pkg?.unitsPerBox || !pkg?.weightPerBoxKg) return 0;
    return (pkg.weightPerBoxKg / pkg.unitsPerBox).toFixed(2);
  });

  constructor() {
    effect(() => {
      const product = this.productData();
      const gallery = product?.media?.galleryImages ?? [];
      const primary =
        gallery.find((img: any) => img.isPrimary)?.url ||
        product?.media?.primaryImageUrl ||
        gallery[0]?.url ||
        '';
      this.selectedImageUrl.set(primary);
    });
  }

  selectImage(url: string): void {
    if (!url || url === this.activeImageUrl()) return;
    this.isSwapping.set(true);

    setTimeout(() => {
      this.selectedImageUrl.set(url);
      this.isSwapping.set(false);
    }, 120);
  }

  setTab(tab: DetailTab): void {
    this.activeTab.set(tab);
  }

}
