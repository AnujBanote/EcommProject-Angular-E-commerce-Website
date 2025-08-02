// src/app/services/seller.service.ts
import { EventEmitter, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { signUp, Login } from '../data-type';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class SellerService {
  isSellerLoggedIn = new BehaviorSubject<boolean>(false);
  isLoginError= new EventEmitter<boolean>(false)

  constructor(private http: HttpClient, private router: Router) {}

  userSignup(data: signUp) {
    this.http
      .post('http://localhost:3000/seller', data, { observe: 'response' })
      .subscribe((result) => {
        if (result && result.body) {
          localStorage.setItem('seller', JSON.stringify(result.body));
          this.isSellerLoggedIn.next(true);
          this.router.navigate(['seller-home']);
        }
      });
  }

  userLogin(data: Login) {
    this.http.get(
      `http://localhost:3000/seller?email=${data.email}&password=${data.password}`,
      {observe:'response'}).subscribe((result:any)=>{
        if(result && result.body && result.body.length===1){
          this.isLoginError.emit(false)
          localStorage.setItem('seller', JSON.stringify(result.body));
          this.router.navigate(['seller-home']);
        }else{
          console.warn("Login Failed");
          this.isLoginError.emit(true)

        }
      }
    );
  }

  reloadSeller() {
    if (typeof window !== 'undefined' && window.localStorage) {
      const s = window.localStorage.getItem('seller');
      if (s) {
        this.isSellerLoggedIn.next(true);
        this.router.navigate(['seller-home']);
      }
    }
  }
}
