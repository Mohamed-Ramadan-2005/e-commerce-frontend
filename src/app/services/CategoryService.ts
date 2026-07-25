import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Category } from '../common/category';

export interface CategoryRequestDto {
  name: string;
}

@Injectable({
    providedIn: 'root'
})
export class CategoryService {

    private baseUrl = '/categories';

    constructor(private http: HttpClient) {}

    getCategories(): Observable<Category[]> {
        return this.http.get<Category[]>(this.baseUrl);
    }

    getCategoryById(id: number): Observable<Category> {
        return this.http.get<Category>(`${this.baseUrl}/${id}`);
    }

    createCategory(categoryData: CategoryRequestDto): Observable<Category> {
        return this.http.post<Category>(this.baseUrl, categoryData);
    }

    updateCategory(id: number, categoryData: CategoryRequestDto): Observable<Category> {
        return this.http.put<Category>(`${this.baseUrl}/${id}`, categoryData);
    }

    deleteCategory(id: number): Observable<any> {
        return this.http.delete(`${this.baseUrl}/${id}`);
    }
}
