import { Injectable, EventEmitter } from '@angular/core';
import { cart, order, product } from '../data-type';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  cartData = new EventEmitter<cart[]>();
  private productUrl = 'http://localhost:3000/products';
  private cartUrl = 'http://localhost:3000/cart';
  private orderUrl = 'http://localhost:3000/order';

  constructor(private http: HttpClient) {}

  addProduct(data: product): Observable<product> {
    return this.http.post<product>(this.productUrl, data);
  }

  productList(): Observable<product[]> {
    return this.http.get<product[]>(this.productUrl);
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`${this.productUrl}/${id}`);
  }

  getProduct(id: string): Observable<product> {
    return this.http.get<product>(`${this.productUrl}/${id}`);
  }

  updateProduct(id: string, data: product): Observable<product> {
    return this.http.put<product>(`${this.productUrl}/${id}`, data);
  }

  popularProducts(): Observable<product[]> {
    return this.http.get<product[]>(`${this.productUrl}?_limit=3`);
  }

  trendyProducts(): Observable<product[]> {
    return this.http.get<product[]>(`${this.productUrl}?_limit=8`);
  }

  searchProducts(query: string): Observable<product[]> {
    return this.http.get<product[]>(
      `${this.productUrl}?name_like=${encodeURIComponent(query)}`
    );
  }

  placeOrder(orderData: order): Observable<order> {
    return this.http.post<order>(this.orderUrl, orderData);
  }

  getOrders(userId: number) {
    return this.http.get<order[]>(`${this.orderUrl}?userId=${userId}`);
  }

  // ✅ Add to local cart (Guest)
  localAddToCart(item: product): void {
    let cartArray: product[] = [];
    const localCart = localStorage.getItem('localCart');
    if (localCart) {
      cartArray = JSON.parse(localCart);
    }
    if (!cartArray.find((p) => p.id === item.id)) {
      cartArray.push(item);
      localStorage.setItem('localCart', JSON.stringify(cartArray));
      this.cartData.emit(this.formatLocalCart(cartArray));
    }
  }

  // ✅ Remove from local cart (Guest)
  removeItemFromLocalCart(productId: number): void {
    const cartData = localStorage.getItem('localCart');
    if (cartData) {
      let items: product[] = JSON.parse(cartData);
      items = items.filter((item) => productId !== item.id);
      localStorage.setItem('localCart', JSON.stringify(items));
      this.cartData.emit(this.formatLocalCart(items));
    }
  }

  // ✅ Format for UI/display
  private formatLocalCart(items: product[]): cart[] {
    return items.map((p) => ({
      ...p,
      productId: p.id,
      userId: 0,
      id: undefined,
    }));
  }

  // ✅ Add to remote cart (Logged-in user)
  addToCart(cartData: cart): Observable<cart> {
    return this.http
      .post<cart>(this.cartUrl, cartData)
      .pipe(tap(() => this.refreshRemoteCart(cartData.userId)));
  }

  getCartList(userId: number): Observable<cart[]> {
    return this.http.get<cart[]>(`${this.cartUrl}?userId=${userId}`);
  }

  removeCartItem(cartId: number, userId: number): Observable<any> {
    return this.http.delete(`${this.cartUrl}/${cartId}`).pipe(
      tap(() => {
        this.refreshRemoteCart(userId);
      })
    );
  }

  private refreshRemoteCart(userId: number): void {
    this.getCartList(userId).subscribe((items) => {
      this.cartData.emit(items);
    });
  }

  clearCart(userId: number): void {
    this.getCartList(userId).subscribe((items) => {
      items.forEach((item) => {
        if (item.id) this.removeCartItem(item.id, userId).subscribe();
      });
    });
  }

  // ✅ Local → Remote Cart transfer (on login)
  localCartToRemoteCart(userId: number): void {
    const localCartData = localStorage.getItem('localCart');
    if (localCartData) {
      const products: product[] = JSON.parse(localCartData);
      products.forEach((prod, index) => {
        const cartData: cart = {
          ...prod,
          productId: prod.id,
          userId,
          id: undefined,
        };
        setTimeout(() => {
          this.addToCart(cartData).subscribe(() => {
            if (index === products.length - 1) {
              localStorage.removeItem('localCart');
            }
          });
        }, index * 300); // Delay for sequential requests
      });
    }
  }
}
