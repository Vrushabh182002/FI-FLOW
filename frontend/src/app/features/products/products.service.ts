import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environments/environment.development";
import { catchError, map } from "rxjs";

@Injectable({
    providedIn: 'root'
})

export class ProductsService {
    private http = inject(HttpClient);
    private prefix = environment.backendUrl;

    getAllProducts() {
        return this.http.get(`${this.prefix}/api/products/all-products`).pipe(
            map((res: any) => res?.data),
            catchError((error) => {
                throw error;
            }),
        );
    }

    getProductById(productId: string | number) {
        return this.http.get(`${this.prefix}/api/products/${productId}`).pipe(
            map((res: any) => res?.data),
            catchError((error) => {
                throw error;
            }),
        );
    }

    createProduct(productData: any) {
        return this.http.post(`${this.prefix}/api/products/create-product`, productData).pipe(
            map((res: any) => res?.data),
            catchError((error) => {
                throw error;
            }),
        );
    }

    updateProductById(productId: string, productData: any) {
        return this.http.post(`${this.prefix}/api/products/update-product/${productId}`, productData).pipe(
            map((res: any) => res?.data),
            catchError((error) => {
                throw error;
            }),
        );
    }

    deleteProductById(productId: string | number) {
        return this.http.post(`${this.prefix}/api/products/${productId}/deactivate`, {}).pipe(
            map((res: any) => res?.data),
            catchError((error) => {
                throw error;
            }),
        )
    }
}