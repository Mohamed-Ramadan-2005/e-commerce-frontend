import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService, ProductRequestDto } from '../../services/ProductService';
import { CategoryService } from '../../services/CategoryService';
import { Product } from '../../common/product';
import { Category } from '../../common/category';

@Component({
  selector: 'app-admin-products',
  imports: [CommonModule, CurrencyPipe, FormsModule],
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.css'
})
export class AdminProducts implements OnInit {
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  isLoading = signal<boolean>(true);
  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  // Form State
  showForm = signal<boolean>(false);
  isEditMode = signal<boolean>(false);
  editingProductId: number | null = null;

  // Form Fields
  name = '';
  description = '';
  price = 0;
  stockQuantity = 0;
  categoryId: number | undefined = undefined;
  imageUrl = '';

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);
    this.categoryService.getCategories().subscribe({
      next: (cats) => this.categories.set(cats),
      error: (err) => console.error('Error loading categories:', err)
    });

    this.productService.getProducts().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : (data?.content || []);
        console.log('Admin products loaded:', list);
        this.products.set(list);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading products:', err);
        this.errorMessage.set('Failed to load products list.');
        this.isLoading.set(false);
      }
    });
  }

  openCreateForm(): void {
    this.isEditMode.set(false);
    this.editingProductId = null;
    this.resetForm();
    this.showForm.set(true);
  }

  openEditForm(product: Product): void {
    this.isEditMode.set(true);
    this.editingProductId = product.id;
    this.name = product.name;
    this.description = product.description;
    this.price = product.price;
    this.stockQuantity = product.stockQuantity;
    this.imageUrl = product.imageUrl;
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.resetForm();
  }

  resetForm(): void {
    this.name = '';
    this.description = '';
    this.price = 0;
    this.stockQuantity = 0;
    this.categoryId = undefined;
    this.imageUrl = '';
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  saveProduct(): void {
    if (!this.name || !this.price || !this.imageUrl) {
      this.errorMessage.set('Name, Price, and Image URL are required.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const payload: ProductRequestDto = {
      name: this.name,
      description: this.description,
      price: +this.price,
      stockQuantity: +this.stockQuantity,
      categoryId: this.categoryId ? +this.categoryId : undefined,
      imageUrl: this.imageUrl
    };

    if (this.isEditMode() && this.editingProductId) {
      this.productService.updateProduct(this.editingProductId, payload).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.successMessage.set('Product updated successfully!');
          this.showForm.set(false);
          this.loadData();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          console.error('Error updating product:', err);
          this.errorMessage.set('Failed to update product.');
        }
      });
    } else {
      this.productService.createProduct(payload).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.successMessage.set('Product created successfully!');
          this.showForm.set(false);
          this.loadData();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          console.error('Error creating product:', err);
          this.errorMessage.set('Failed to create product.');
        }
      });
    }
  }

  deleteProduct(id: number): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.successMessage.set('Product deleted successfully.');
          this.loadData();
        },
        error: (err) => {
          console.error('Error deleting product:', err);
          this.errorMessage.set('Failed to delete product.');
        }
      });
    }
  }
}
