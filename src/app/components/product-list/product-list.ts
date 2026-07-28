import { Component, OnInit, signal } from '@angular/core';
import { Product } from '../../common/product';
import { ProductService, GetResponseProducts } from '../../services/ProductService';
import { CartService } from '../../services/CartService';
import { AuthService } from '../../services/AuthService';
import { CurrencyPipe } from '@angular/common';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-product-list',
  imports: [CurrencyPipe, CommonModule, RouterLink],
  templateUrl: './product-list-grid.html',
  styleUrl: './product-list.css',
})
export class ProductList implements OnInit {
  products = signal<Product[]>([]);
  
  // Pagination properties
  pageNumber = signal<number>(1);
  pageSize = signal<number>(5);
  totalElements = signal<number>(0);
  totalPages = signal<number>(0);

  previousCategoryId: number = 1;
  previousKeyword: string = '';
  currentCategoryId: number = 1;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    public authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(() => {
      this.listProducts();
    });
  }

  addToCart(product: Product) {
    this.cartService.addToCart(product, 1);
  }

  listProducts() {
    const searchMode: boolean = this.route.snapshot.paramMap.has('keyword');

    if (searchMode) {
      this.handleSearchProducts();
    } else {
      this.handleListProducts();
    }
  }

  handleSearchProducts() {
    const theKeyword: string = this.route.snapshot.paramMap.get('keyword')!;

    if (this.previousKeyword !== theKeyword) {
      this.pageNumber.set(1);
    }
    this.previousKeyword = theKeyword;

    this.productService.searchProductsPaginate(
      this.pageNumber() - 1,
      this.pageSize(),
      theKeyword
    ).subscribe(this.processResult());
  }

  handleListProducts() {
    const hasCategoryId: boolean = this.route.snapshot.paramMap.has('id');

    if (hasCategoryId) {
      this.currentCategoryId = +this.route.snapshot.paramMap.get('id')!;
    } else {
      this.currentCategoryId = 1;
    }

    if (this.previousCategoryId !== this.currentCategoryId) {
      this.pageNumber.set(1);
    }
    this.previousCategoryId = this.currentCategoryId;

    if (hasCategoryId) {
      this.productService.getProductsByCategoryPaginate(
        this.pageNumber() - 1,
        this.pageSize(),
        this.currentCategoryId
      ).subscribe(this.processResult());
    } else {
      this.productService.getProductsPaginate(
        this.pageNumber() - 1,
        this.pageSize()
      ).subscribe(this.processResult());
    }
  }

  processResult() {
    return (data: GetResponseProducts) => {
      console.log('Paginated products received:', data);
      this.products.set(data.content);
      this.pageNumber.set(data.number + 1);
      this.pageSize.set(data.size);
      this.totalElements.set(data.totalElements);
      this.totalPages.set(data.totalPages);
    };
  }

  updatePageSize(pageSizeSelectValue: string) {
    this.pageSize.set(+pageSizeSelectValue);
    this.pageNumber.set(1);
    this.listProducts();
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageNumber.set(page);
      this.listProducts();
    }
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }
}
