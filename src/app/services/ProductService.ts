import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../common/product';

export interface GetResponseProducts {
    content: Product[];
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
}

export interface ProductRequestDto {
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  categoryId?: number;
  imageUrl: string;
}

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    
    private baseUrl = '/products';

    constructor(private http: HttpClient) {}

    getProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(this.baseUrl);
    }

    getProductsPaginate(thePage: number, thePageSize: number): Observable<GetResponseProducts> {
        const url = `${this.baseUrl}?page=${thePage}&size=${thePageSize}`;
        return this.http.get<GetResponseProducts>(url);
    }

    getProductsByCategory(theCategoryId: number): Observable<Product[]> {
        const searchUrl = `${this.baseUrl}/category/${theCategoryId}`;
        return this.http.get<Product[]>(searchUrl);
    }

    getProductsByCategoryPaginate(thePage: number, thePageSize: number, theCategoryId: number): Observable<GetResponseProducts> {
        const url = `${this.baseUrl}/category/${theCategoryId}?page=${thePage}&size=${thePageSize}`;
        return this.http.get<GetResponseProducts>(url);
    }

    searchProducts(theKeyword: string): Observable<Product[]> {
        const searchUrl = `${this.baseUrl}/search/${theKeyword}`;
        return this.http.get<Product[]>(searchUrl);
    }

    searchProductsPaginate(thePage: number, thePageSize: number, theKeyword: string): Observable<GetResponseProducts> {
        const url = `${this.baseUrl}/search/${theKeyword}?page=${thePage}&size=${thePageSize}`;
        return this.http.get<GetResponseProducts>(url);
    }

    getProduct(theProductId: number): Observable<Product> {
        const productUrl = `${this.baseUrl}/${theProductId}`;
        return this.http.get<Product>(productUrl);
    }

    createProduct(productData: ProductRequestDto): Observable<Product> {
        return this.http.post<Product>(this.baseUrl, productData);
    }

    updateProduct(id: number, productData: ProductRequestDto): Observable<Product> {
        return this.http.put<Product>(`${this.baseUrl}/${id}`, productData);
    }

    deleteProduct(id: number): Observable<any> {
        return this.http.delete(`${this.baseUrl}/${id}`);
    }
}