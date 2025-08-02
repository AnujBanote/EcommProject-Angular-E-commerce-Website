import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute,Router  } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ProductService } from '../services/product.service';
import { cart, product } from '../data-type';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css'],
})
export class ProductDetailsComponent implements OnInit {
  productData?: product & { quantity?: number };
  productQuantity = 1;
  removeCart = false;
  userId: number | null = null;
  cartItems: cart[] = [];

  showSuccessMessage = false; // ✅ NEW

  constructor(
    private activeRoute: ActivatedRoute,
    private productService: ProductService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.activeRoute.paramMap.subscribe((params) => {
      const productIdStr = params.get('productId');
      if (productIdStr) {
        this.loadProduct(productIdStr);
      }
    });

    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');
      if (user) {
        this.userId = JSON.parse(user).id;

        if (this.userId !== null) {
          this.productService.getCartList(this.userId).subscribe((items) => {
            this.cartItems = items;
            this.productService.cartData.emit(items);
            this.checkIfInCart();
          });
        }
      } else {
        const localCart = localStorage.getItem('localCart');
        if (localCart) {
          this.cartItems = JSON.parse(localCart).map((p: product) => ({
            ...p,
            productId: p.id,
            userId: 0,
            id: undefined,
          }));
          this.checkIfInCart();
        }
      }

      this.productService.cartData.subscribe((items) => {
        this.cartItems = items;
        this.checkIfInCart();
      });
    }
  }

  private loadProduct(productIdStr: string): void {
    this.productService.getProduct(productIdStr).subscribe((result) => {
      this.productData = result;
      this.checkIfInCart();
    });
  }

  private checkIfInCart(): void {
    if (this.productData) {
      this.removeCart = this.cartItems.some(
        (item) => item.productId === this.productData!.id
      );
    }
  }

  handleQuantity(val: 'plus' | 'min'): void {
    if (val === 'plus' && this.productQuantity < 20) this.productQuantity++;
    else if (val === 'min' && this.productQuantity > 1) this.productQuantity--;
  }

  addToCart(): void {
    if (!this.productData) return;

    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('user');

      if (!user) {
        this.productData.quantity = this.productQuantity;
        this.productService.localAddToCart(this.productData);
        this.displaySuccessMessage(); // ✅ NEW
        return;
      }

      const userId = JSON.parse(user).id;
      const cartData: cart = {
        ...this.productData,
        id: undefined,
        productId: this.productData.id,
        userId,
        quantity: this.productQuantity,
      };

      this.productService.addToCart(cartData).subscribe(() => {
        this.removeCart = true;
        this.displaySuccessMessage(); // ✅ NEW
      });
    }
  }
  

  removeFromCart(): void {
    if (!this.productData || !isPlatformBrowser(this.platformId)) return;

    const matchedItem = this.cartItems.find(
      (item) => item.productId === this.productData?.id
    );

    if (this.userId !== null) {
      if (matchedItem && matchedItem.id !== undefined) {
        this.productService.removeCartItem(matchedItem.id, this.userId).subscribe(() => {
          this.removeCart = false;
        });
      }
    } else {
      this.productService.removeItemFromLocalCart(this.productData.id); // ✅ FIXED here
      this.removeCart = false;
    }
  }

  private displaySuccessMessage(): void {
    this.showSuccessMessage = true;
    setTimeout(() => (this.showSuccessMessage = false), 2000); // hide after 2s
  }

  buyNow(): void {
  if (isPlatformBrowser(this.platformId)) {
    const user = localStorage.getItem('user');
    if (!user) {
      alert('Please log in to proceed with Buy Now.');
      return;
    }

  
    const userId = JSON.parse(user).id;
    const cartData: cart = {
      ...this.productData!,
      id: undefined,
      productId: this.productData!.id,
      userId,
      quantity: this.productQuantity
    };

    this.productService.addToCart(cartData).subscribe(() => {
      this.router.navigate(['/checkout']);
    });
  }
}

}
