import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-search',
  imports: [],
  templateUrl: './search.html',
  styleUrl: './search.css'
})
export class Search {

  constructor(private router: Router) {}

  doSearch(value: string) {
    if (value && value.trim().length > 0) {
      this.router.navigateByUrl(`/search/${value}`);
    } else {
      this.router.navigateByUrl('/products');
    }
  }
}
