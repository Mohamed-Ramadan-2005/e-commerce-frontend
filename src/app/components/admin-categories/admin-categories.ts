import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService, CategoryRequestDto } from '../../services/CategoryService';
import { Category } from '../../common/category';

@Component({
  selector: 'app-admin-categories',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-categories.html',
  styleUrl: './admin-categories.css'
})
export class AdminCategories implements OnInit {
  categories = signal<Category[]>([]);
  isLoading = signal<boolean>(true);
  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  showForm = signal<boolean>(false);
  isEditMode = signal<boolean>(false);
  editingCategoryId: number | null = null;
  name = '';

  constructor(private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading.set(true);
    this.categoryService.getCategories().subscribe({
      next: (cats: any) => {
        const list = Array.isArray(cats) ? cats : (cats?.content || []);
        this.categories.set(list);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        this.errorMessage.set('Failed to load categories.');
        this.isLoading.set(false);
      }
    });
  }

  openCreateForm(): void {
    this.isEditMode.set(false);
    this.editingCategoryId = null;
    this.name = '';
    this.showForm.set(true);
  }

  openEditForm(category: Category): void {
    this.isEditMode.set(true);
    this.editingCategoryId = category.id;
    this.name = category.name;
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.name = '';
  }

  saveCategory(): void {
    if (!this.name || !this.name.trim()) {
      this.errorMessage.set('Category name is required.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const payload: CategoryRequestDto = { name: this.name.trim() };

    if (this.isEditMode() && this.editingCategoryId) {
      this.categoryService.updateCategory(this.editingCategoryId, payload).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.successMessage.set('Category updated successfully!');
          this.showForm.set(false);
          this.loadCategories();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          console.error('Error updating category:', err);
          this.errorMessage.set('Failed to update category.');
        }
      });
    } else {
      this.categoryService.createCategory(payload).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.successMessage.set('Category created successfully!');
          this.showForm.set(false);
          this.loadCategories();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          console.error('Error creating category:', err);
          this.errorMessage.set('Failed to create category.');
        }
      });
    }
  }

  deleteCategory(id: number): void {
    if (confirm('Are you sure you want to delete this category?')) {
      this.categoryService.deleteCategory(id).subscribe({
        next: () => {
          this.successMessage.set('Category deleted successfully.');
          this.loadCategories();
        },
        error: (err) => {
          console.error('Error deleting category:', err);
          this.errorMessage.set('Failed to delete category.');
        }
      });
    }
  }
}
