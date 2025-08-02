import { Component } from '@angular/core';
import { ProductService } from '../services/product.service';
import { product } from '../data-type';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {faTrash,faEdit} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome'; 

@Component({
  selector: 'app-seller-home',
  standalone: true,
  templateUrl: './seller-home.component.html',
  styleUrls: ['./seller-home.component.css'],
  imports: [CommonModule,FontAwesomeModule,RouterModule],
})
export class SellerHomeComponent {
  productList: undefined | product[];
  productMessage: undefined | string;
  icon=faTrash;
  iconEdit=faEdit
  constructor(private product: ProductService) {}
  ngOnInit(): void {
    this.list();
  }
  deleteProduct(id: number) {
    this.product.deleteProduct(id).subscribe((result) => {
      if (result) {
        this.productMessage = 'Product is Deleted';
        this.list();
      }
    });
    setTimeout(() => {
      this.productMessage = undefined;
    }, 3000);
  }
  list() {
    this.product.productList().subscribe((result) => {
      if (result) {
        this.productList = result;
      }
    });
  }
}
