import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Category } from '../../common/category';
import { CategoryService } from '../../services/CategoryService';
import { AuthService } from '../../services/AuthService';

@Component({
  selector: 'app-product-category-menu',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './product-category-menu.html',
  styleUrl: './product-category-menu.css',
})
export class ProductCategoryMenu implements OnInit {
  categories = signal<Category[]>([]);

  constructor(
    private categoryService: CategoryService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories.set(data);
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
      }
    });
  }
}
