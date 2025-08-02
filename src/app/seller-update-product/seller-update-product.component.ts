// src/app/seller-update-product/seller-update-product.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../services/product.service';
import { product } from '../data-type';

@Component({
  selector: 'app-seller-update-product',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './seller-update-product.component.html',
  styleUrls: ['./seller-update-product.component.css'],
})
export class SellerUpdateProductComponent implements OnInit {
  productId: string | null = null;
  productData: product | null = null;
  errorMessage: string | null = null;
  updateMessage: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private product: ProductService
  ) {}

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    if (this.productId) {
      this.product.getProduct(this.productId).subscribe({
        next: (data) => {
          this.productData = data;
        },
        error: (err) => {
          this.errorMessage = 'Could not load product with ID ' + this.productId;
          console.error(err);
        },
      });
    } else {
      this.errorMessage = 'No valid product ID in route';
    }
  }

  submit(): void {
    if (this.productId && this.productData) {
      this.product
        .updateProduct(this.productId, this.productData)
        .subscribe({
          next: () => {
            this.updateMessage = 'Product has updated';
            setTimeout(() => {
              this.updateMessage = null;
            }, 3000);
          },
          error: () => {
            this.errorMessage = 'Update failed';
            setTimeout(() => {
              this.errorMessage = null;
            }, 3000);
          },
        });
    }
  }
}
