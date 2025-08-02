import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';       
import { FormsModule } from '@angular/forms';
import { SellerService } from '../services/seller.service';
import { signUp, Login } from '../data-type';
import { Router } from '@angular/router';

@Component({
  selector: 'app-seller-auth',
  standalone: true,
  imports: [
    CommonModule,    
    FormsModule      
  ],
  templateUrl: './seller-auth.component.html',
  styleUrls: ['./seller-auth.component.css'],
})
export class SellerAuthComponent implements OnInit {
  showLogin = false;
  authError:string=""
  constructor(
    private seller: SellerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.seller.reloadSeller();
  }

  signUp(data: signUp): void {
    console.warn('Signing up with:', data);
    this.seller.userSignup(data);
  }

  Login(data: signUp): void {
    this.seller.userLogin(data);
    this.seller.isLoginError.subscribe((isError)=>{
       if(isError){
        this.authError="Email or Password is Incorrect"
       }
    })
  }

  openLogin(): void {
    this.showLogin = true;
  }

  openSignUp(): void {
    this.showLogin = false;
  }
}
