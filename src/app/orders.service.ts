// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { Order } from './models/order.model';

// import { User } from './user';

// @Injectable({
//   providedIn: 'root'
// })

// // Service to handle order-related operations
// export class OrderService {

//   private apiBaseUrl = 'http://localhost:8080/api';  // Base URL for the test server

//   constructor(private http: HttpClient) { }     // Inject HttpClient for making HTTP requests

//   // Fetch customer details by user ID
//   getCustomer(userId: number): Observable<User[]> {
//     return this.http.get<User[]>(`${this.apiBaseUrl}/customers?userID=${userId}`);
//   }

//   // Update customer address
//   updateCustomerAddress(customerId: string, updatedCustomer: User): Observable<User> {
//     return this.http.put<User>(`${this.apiBaseUrl}/customers/${customerId}`, updatedCustomer);
//   }


//   // Fetch cart details by user ID
//   getCart(userId: number): Observable<any> {
//     return this.http.get(`${this.apiBaseUrl}/carts?userID=${userId}`);
//   }

//   // Place a new order
//   placeOrder(order: any): Observable<any> {
//     return this.http.post(`${this.apiBaseUrl}/orders`, order);
//   }

//   // Fetch orders by user ID
//   getOrdersByUser(userID: number): Observable<Order[]> {
//     return this.http.get<Order[]>(`http://localhost:3000/orders?userID=${userID}`);
//   }
// }


import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order } from './models/order.model';
import { User } from './user';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private apiBaseUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) { }

  getCustomer(id: number): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiBaseUrl}/customers?userID=${id}`);
  }

  updateCustomerAddress(customerId: string, updatedCustomer: User): Observable<User> {
    return this.http.put<User>(`${this.apiBaseUrl}/customer/${customerId}`, updatedCustomer);
  }

  getCart(id: number): Observable<any> {
    return this.http.get(`${this.apiBaseUrl}/carts/customer/${id}`);
  }

  placeOrder(order: any): Observable<any> {
    return this.http.post(`${this.apiBaseUrl}/orders`, order);
  }

  getOrdersByUser(userID: number): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiBaseUrl}/orders/user/${userID}`);
  }
}
