import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap ,RouterModule  } from '@angular/router';
import { ProductService } from '../services/product.service';
import { product } from '../data-type';
import { switchMap, map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule,RouterModule],
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})
export class SearchComponent implements OnInit {
  searchResult: product[] = [];
  query = '';

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    // Subscribe to queryParamMap so each navigation triggers filtering
    this.route.queryParamMap
      .pipe(
        map((params: ParamMap) => params.get('q')?.trim().toLowerCase() || ''),
        switchMap((q: string) => {
          this.query = q;
          return this.productService.productList().pipe(
            map((all) =>
              q
                ? all.filter((p) => this.matchesQuery(p, q))
                : []
            )
          );
        })
      )
      .subscribe((results: product[]) => {
        this.searchResult = results;
      });
  }

  private matchesQuery(p: product, q: string): boolean {
    return [p.name, p.category, p.color, p.description]
      .filter(Boolean)
      .some((field) => field!.toLowerCase().includes(q));
  }
}
