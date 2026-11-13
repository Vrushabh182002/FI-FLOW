import { Routes } from "@angular/router";

export const routes: Routes = [
    {
        path:'products-list',
        loadComponent: () => import('./components/products-list/products-list').then((m) => m.ProductsList),
    },
    
    {
        path:'products-form',
        loadComponent: () => import('./components/products-form/products-form').then((m) => m.ProductsForm),
    },

    {
        path:'product-image-upload',
        loadComponent: () => import('./components/product-image-upload/product-image-upload').then((m) => m.ProductImageUpload),    
    }
]