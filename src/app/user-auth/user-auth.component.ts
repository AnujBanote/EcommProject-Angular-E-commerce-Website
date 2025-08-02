import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { signUp, Login, product, cart } from '../data-type';
import { UserService } from '../services/user.service';
import { ProductService } from '../services/product.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  selector: 'app-user-auth',
  templateUrl: './user-auth.component.html',
  styleUrls: ['./user-auth.component.css'],
})
export class UserAuthComponent implements OnInit {
  isLoginMode = false;
  loading = false;

  constructor(
    private userService: UserService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        this.router.navigate(['/']);
      }
    }
  }

  toggleMode(): void {
    this.isLoginMode = !this.isLoginMode;
  }

  onSubmit(formData: signUp | Login): void {
    if (this.isLoginMode) {
      this.login(formData as Login);
    } else {
      this.signUp(formData as signUp);
    }
  }

  private signUp(data: signUp): void {
    this.loading = true;
    this.userService.userSignUp(data).subscribe(() => {
      alert('✅ Sign-up successful. Please log in.');
      this.isLoginMode = true;
      this.loading = false;
    }, () => this.loading = false);
  }

  private login(credentials: Login): void {
    this.loading = true;
    this.userService.userLogin(credentials).subscribe((users) => {
      if (users && users.length) {
        const user = users[0];
        localStorage.setItem('user', JSON.stringify(user));
        this.localCartToRemoteCart(user.id);
        this.router.navigate(['/']);
      } else {
        alert('❗ Invalid email or password.');
      }
      this.loading = false;
    }, () => this.loading = false);
  }

  private localCartToRemoteCart(userId: number): void {
    const data = localStorage.getItem('localCart');
    if (data) {
      const cartDataList: product[] = JSON.parse(data);
      cartDataList.forEach((prod, idx) => {
        const cartData: cart = {
          ...prod,
          productId: prod.id,
          userId,
        };
        delete (cartData as any).id;
        setTimeout(() => {
          this.productService.addToCart(cartData).subscribe();
          if (idx === cartDataList.length - 1) {
            localStorage.removeItem('localCart');
            this.productService.getCartList(userId).subscribe((items) => {
              this.productService.cartData.emit(items);
            });
          }
        }, 500);
      });
    }
  }
}
