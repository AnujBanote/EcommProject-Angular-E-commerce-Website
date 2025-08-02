import {
  Component,
  OnInit,
  Inject,
  PLATFORM_ID,
  HostListener,
} from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { ProductService } from '../services/product.service';
import { product, cart } from '../data-type';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit {
  menuType: 'default' | 'seller' | 'user' = 'default';
  sellerName = '';
  userName = '';
  cartItems = 0;

  private allProducts: product[] = [];
  private searchTerms = new Subject<string>();
  suggestions: product[] = [];
  selectedIndex = -1;

  constructor(
    private router: Router,
    private productService: ProductService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.productService.productList().subscribe((plist) => (this.allProducts = plist));

    if (isPlatformBrowser(this.platformId)) {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        this.userName = JSON.parse(storedUser).name;
      }

      this.setCartCount();

      this.productService.cartData.subscribe((items: cart[]) => {
        this.cartItems = items.length;
      });
    }

    this.router.events.subscribe((ev) => {
      if (ev instanceof NavigationEnd) {
        this.menuType = 'default';
        this.sellerName = '';

        if (isPlatformBrowser(this.platformId)) {
          const storedSeller = localStorage.getItem('seller');
          if (storedSeller && ev.urlAfterRedirects.includes('seller')) {
            const s = JSON.parse(storedSeller);
            this.sellerName = Array.isArray(s) ? s[0]?.name : s?.name;
            this.menuType = 'seller';
            return;
          }
          const storedUser2 = localStorage.getItem('user');
          if (storedUser2) {
            this.userName = JSON.parse(storedUser2).name;
            this.menuType = 'user';
            this.setCartCount();
            return;
          }
        }
      }
    });

    this.searchTerms
      .pipe(
        debounceTime(200),
        distinctUntilChanged(),
        map((term) => (term ? this.filterLocalProducts(term) : []))
      )
      .subscribe((results) => {
        this.suggestions = results;
        this.selectedIndex = -1;
      });
  }

  private setCartCount(): void {
    if (isPlatformBrowser(this.platformId)) {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const userId = JSON.parse(storedUser).id;
        this.productService.getCartList(userId).subscribe((items) => {
          this.cartItems = items.length;
          this.productService.cartData.emit(items);
        });
      } else {
        const localCart = localStorage.getItem('localCart');
        this.cartItems = localCart ? JSON.parse(localCart).length : 0;
      }
    }
  }

  searchProduct(evt: KeyboardEvent) {
    const term = (evt.target as HTMLInputElement).value.trim();
    this.searchTerms.next(term);
  }

  submitSearch(val: string) {
    const q = val.trim();
    if (!q) return;
    this.router.navigate(['/search'], { queryParams: { q } });
    this.suggestions = [];
  }

  navigateToDetails(prod: product) {
    this.router.navigate(['/details', prod.id]);
    this.suggestions = [];
  }

  handleKeyDown(event: KeyboardEvent) {
    const length = this.suggestions.length;
    if (!length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.selectedIndex = (this.selectedIndex + 1) % length;
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.selectedIndex = (this.selectedIndex - 1 + length) % length;
    } else if (event.key === 'Enter' && this.selectedIndex >= 0) {
      event.preventDefault();
      this.navigateToDetails(this.suggestions[this.selectedIndex]);
    }
  }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    if (!(event.target as HTMLElement).closest('.nav-search')) {
      this.suggestions = [];
    }
  }

  logout(type: 'seller' | 'user') {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(type === 'seller' ? 'seller' : 'user');
    }
    this.router.navigate(['/']);
    this.menuType = 'default';
    this.cartItems = 0;
  }

  private filterLocalProducts(q: string): product[] {
    const term = q.toLowerCase();
    return this.allProducts.filter((p) =>
      [p.name, p.category, p.color, p.description, p.price?.toString()].some(
        (f) => f?.toLowerCase().includes(term)
      )
    );
  }
}
