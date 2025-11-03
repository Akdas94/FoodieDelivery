// import { HttpClient } from '@angular/common/http';
// import { HttpClientModule } from '@angular/common/module.d-CnjH8Dlt';
// import { Injectable } from '@angular/core';
// import { Restaurant } from './restaurant-dashboard/restaurantdb';

// @Injectable({
//   providedIn: 'root'
// })
// export class RestaurantOwnerService {

//   constructor(private http:HttpClient) { }

//   baseUrl = 'http://localhost:3000';

//   getRestaurantByEmail(email: string) {
//     return this.http.get<Restaurant[]>(`${this.baseUrl}/restaurantUsers?email=${email}`);

//   }
// }




// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { MenuItem } from './restaurant-dashboard/restaurantdb';

// @Injectable({
//   providedIn: 'root'
// })
// export class RestaurantOwnerService {
//   private apiUrl = 'http://localhost:8080/api/menu-items';

//   constructor(private http: HttpClient) {}

//   getMenuItemsByRestaurantId(restaurantId: number): Observable<MenuItem[]> {
//     return this.http.get<MenuItem[]>(`${this.apiUrl}/getMenuItemsByRestaurantId/restaurant/${restaurantId}`);
//   }

//   createMenuItem(restaurantId: number, item: MenuItem): Observable<MenuItem> {
//     return this.http.post<MenuItem>(`${this.apiUrl}/createMenuItem/restaurant/${restaurantId}`, item);
//   }

//   updateMenuItem(itemId: number, item: MenuItem): Observable<MenuItem> {
//     return this.http.put<MenuItem>(`${this.apiUrl}/updateMenuItem/${itemId}`, item);
//   }

//   deleteMenuItem(itemId: number): Observable<void> {
//     return this.http.delete<void>(`${this.apiUrl}/deleteMenuItem/${itemId}`);
//   }
// }



import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { MenuItem } from './restaurant-dashboard/restaurantdb';
import { restaurantUsers } from './restaurantUsers';

@Injectable({
  providedIn: 'root'
})
export class RestaurantOwnerService {
  private apiUrl = 'http://localhost:8082';

  constructor(private http: HttpClient) { }

  // GET: Fetch menu items by restaurant ID
  getMenuItemsByRestaurantId(restaurantId: number): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.apiUrl}/api/auth/menu-items/getMenuItemsByRestaurantId/restaurant/${restaurantId}`).pipe(
      tap(items => {
        items.forEach(item => console.log('Fetched menu item:', item));
      })
    );
  }

  // POST: Create a new menu item for a restaurant
  createMenuItem(restaurantId: number, item: MenuItem): Observable<MenuItem> {
    return this.http.post<MenuItem>(`${this.apiUrl}/api/auth/menu-items/createMenuItem/restaurant/${restaurantId}`, item);
  }

  // PUT: Update an existing menu item by item ID
  updateMenuItem(itemId: number, item: MenuItem): Observable<MenuItem> {
    return this.http.put<MenuItem>(`${this.apiUrl}/api/auth/menu-items/updateMenuItem/${itemId}`, item);
  }

  // DELETE: Delete a menu item by item ID
  deleteMenuItem(itemId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/api/auth/menu-items/deleteMenuItem/${itemId}`);
  }

  getCustomers(email: String, password: String): Observable<restaurantUsers> {
    return this.http.get<restaurantUsers>(`${this.apiUrl}/api/auth/restaurants/${email}/${password}`);
  }
}
