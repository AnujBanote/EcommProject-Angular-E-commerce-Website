import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ProductService } from '../services/product.service';
import { cart } from '../data-type';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart-page.component.html',
  styleUrls: ['./cart-page.component.css'],
})
export class CartPageComponent implements OnInit {
  cartItems: cart[] = [];
  totalAmount = 0;
  tax = 0;
  delivery = 50;
  discount = 0;
  grandTotal = 0;
  userId: number | null = null;

  constructor(
    private productService: ProductService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');
      if (user) {
        this.userId = JSON.parse(user).id;
        if (this.userId !== null) {
          this.loadRemoteCart(this.userId);
        }
      } else {
        this.loadLocalCart();
      }

      this.productService.cartData.subscribe((items) => {
        this.cartItems = items;
        this.calculateTotals();
      });
    }
  }

  private loadRemoteCart(userId: number): void {
    this.productService.getCartList(userId).subscribe((items) => {
      this.cartItems = items;
      this.calculateTotals();
      this.productService.cartData.emit(items);
    });
  }

  private loadLocalCart(): void {
    const localCart = localStorage.getItem('localCart');
    if (localCart) {
      this.cartItems = JSON.parse(localCart).map((p: any) => ({
        ...p,
        productId: p.id,
        userId: 0,
        id: undefined,
      }));
      this.calculateTotals();
      this.productService.cartData.emit(this.cartItems);
    }
  }

  private calculateTotals(): void {
    this.totalAmount = this.cartItems.reduce(
      (acc, item) => acc + (Number(item.price) * (item.quantity || 1)),
      0
    );
    this.tax = Math.round(this.totalAmount * 0.1);
    this.discount = Math.round(this.totalAmount * 0.05);
    this.grandTotal = this.totalAmount + this.tax + this.delivery - this.discount;
  }

  removeFromCart(item: cart): void {
    if (isPlatformBrowser(this.platformId)) {
      if (this.userId && item.id !== undefined) {
        this.productService.removeCartItem(item.id, this.userId).subscribe();
      } else if (item.productId) {
        this.productService.removeItemFromLocalCart(item.productId); // ✅ FIXED here
      }
    }
  }

  checkout(): void {
    if (this.userId || this.cartItems.length > 0) {
      this.router.navigate(['/checkout']);
    } else {
      alert('❗ Please log in to proceed to checkout.');
      this.router.navigate(['/user-auth']);
    }
  }
}
