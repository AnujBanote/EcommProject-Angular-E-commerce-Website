export interface signUp {
  name: string;
  email: string;
  password: string;
  id: number;
}
export interface Login {
  email: string;
  password: string;
}
export interface product {
  name: string;
  price: number;
  category: string;
  color: string;
  image: string;
  description: string;
  id:number; 
  quantity:undefined | number
}
export interface cart {
  name: string;
  price: number;
  category: string;
  color: string;
  image: string;
  description: string;
  id: number | undefined;
  quantity: undefined | number;
  productId?: number;  
  userId: number;
}
export interface order {
  id?: number; // Optional, added by backend
  userId: number;
  items: cart[];
  totalAmount: number;
  billingDetails: {
    fullName: string;
    email: string;
    address: string;
    city: string;
    zip: string;
  };
  orderDate: string;
  status: string; // e.g., "Processing", "Shipped", etc.
}


