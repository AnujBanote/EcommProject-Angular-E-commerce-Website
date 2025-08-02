import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';
import { ProductService } from '../services/product.service';
import { product } from '../data-type';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, NgbCarouselModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  popularProducts: product[] = [];
  trendyProducts: product[] = [];
  userId: number | null = null;

  constructor(
    private productService: ProductService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.productService.popularProducts().subscribe((data) => {
      this.popularProducts = data;
    });
    this.productService.trendyProducts().subscribe((data) => {
      this.trendyProducts = data;
    });

    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');
      if (user) {
        this.userId = JSON.parse(user).id;
      }
    }
  }

  addToCart(item: product): void {
    if (this.userId) {
      const cartItem = {
        ...item,
        productId: item.id,
        userId: this.userId,
        id: undefined,
      };
      this.productService.addToCart(cartItem).subscribe(() => {
        alert('✅ Added to Cart!');
      });
    } else {
      this.productService.localAddToCart(item);
      alert('✅ Added to Cart!');
    }
  }
}
