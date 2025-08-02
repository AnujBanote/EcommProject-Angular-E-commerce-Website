import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { SellerService } from './services/seller.service';

export const authGuard: CanActivateFn = (route, state) => {
  const sellerService = inject(SellerService);
  const router = inject(Router);

  const loggedIn = sellerService.isSellerLoggedIn.getValue();
  if (loggedIn) {
    return true;
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    const stored = window.localStorage.getItem('seller');
    if (stored) {
      sellerService.isSellerLoggedIn.next(true);
      return true;
    }
  }

  return router.createUrlTree(['/seller-auth']);
}