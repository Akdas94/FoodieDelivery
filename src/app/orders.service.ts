import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order } from './models/order.model';
import { UserCart } from './models/cart.model'; // Import UserCart
import { User } from './user';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private apiBaseUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) { }

  getCustomer(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiBaseUrl}/customer/${id}`);
  }

  getCart(id: number): Observable<UserCart> {
    return this.http.get<UserCart>(`${this.apiBaseUrl}/carts/customer/${id}`); 
  }

  // initiatePayment(amount: number, currency: string): Observable<any> {
  //   return this.http.post(`${this.apiBaseUrl}/payment/createOrder?amount=${amount}&currency=${currency}`, {});
  // }


  initiatePayment(amount: number, currency: string): Observable<any> {
    const url = `${this.apiBaseUrl}/payment/createOrder`;
    let params = new HttpParams()
        .set('amount', amount.toString())
        .set('currency', currency);
    return this.http.post(url, null, { params: params });
  }

  finalizeOrder(finalOrderData: any): Observable<any> {
    return this.http.post(`${this.apiBaseUrl}/orders/place`, finalOrderData);
  }

  updateCustomerAddress(customerId: string, updatedCustomer: User): Observable<User> {
    return this.http.put<User>(`${this.apiBaseUrl}/customer/${customerId}`, updatedCustomer);
  }
  
  getOrdersByUser(userID: number): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiBaseUrl}/orders/user/${userID}`);
  }
}
