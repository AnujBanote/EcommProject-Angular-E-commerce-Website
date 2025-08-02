import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../services/product.service';
import { cart } from '../data-type';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css'],
})
export class CheckoutPageComponent implements OnInit {
  cartItems: cart[] = [];
  totalAmount = 0;
  tax = 0;
  delivery = 50;
  discount = 0;
  grandTotal = 0;

  billing = {
    fullName: '',
    email: '',
    address: '',
    city: '',
    zip: ''
  };

  userId: number | null = null;
  orderPlaced = false;

  constructor(
    private productService: ProductService,
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');
      if (user) {
        this.userId = JSON.parse(user).id;
      }

      this.productService.cartData.subscribe(items => {
        this.cartItems = items;
        this.calculateTotals();
      });

      if (this.userId !== null) {
        this.productService.getCartList(this.userId).subscribe(items => {
          this.cartItems = items;
          this.calculateTotals();
          this.productService.cartData.emit(items);
        });
      }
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

  placeOrder(): void {
    if (!this.userId || this.cartItems.length === 0) {
      alert('❗ No user or empty cart. Please add items to cart.');
      return;
    }

    if (
      !this.billing.fullName ||
      !this.billing.email ||
      !this.billing.address ||
      !this.billing.city ||
      !this.billing.zip
    ) {
      alert('❗ Please fill in all billing details before placing the order.');
      return;
    }

    const order = {
      userId: this.userId,
      items: this.cartItems,
      totalAmount: this.grandTotal,
      billingDetails: { ...this.billing },
      orderDate: new Date(),
      status: 'Processing'
    };

    this.http.post('http://localhost:3000/order', order).subscribe(() => {
      alert('✅ Order placed successfully!');
      this.billing = { fullName: '', email: '', address: '', city: '', zip: '' };

      this.productService.clearCart(this.userId || 0);
      this.cartItems = [];
      this.calculateTotals();
      this.orderPlaced = true;
      this.productService.cartData.emit([]);
    });
  }

  goToOrders(): void {
    this.router.navigate(['/order-history']);
  }
}
