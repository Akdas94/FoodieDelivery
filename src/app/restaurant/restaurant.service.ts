import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Observable } from 'rxjs';
import { restaurantUsers } from '../restaurantUsers';
import { MenuItem } from '../restaurant-dashboard/restaurantdb';



// export interface Restaurant {
//   id: number;
//   name: string;
//   rating: number;
//   image: string;
// }

@Injectable({
  providedIn: 'root'
})
export class RestaurantService {

  private apiurl = 'http://localhost:8082';

  constructor(private http: HttpClient) { }

  // ✅ Existing method to fetch all restaurants from Spring Boot
  getRestaurants(): Observable<restaurantUsers[]> {
    return this.http.get<restaurantUsers[]>(`${this.apiurl}/api/auth/restaurants/getAllRestaurants`);
  }

  // ✅ Added method to fetch menu items for a selected restaurant
  getMenuItemsByRestaurantId(restaurantId: number): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.apiurl}/api/auth/menu-items/getMenuItemsByRestaurantId/restaurant/${restaurantId}`);
  }

  getCustomers(email: String, password: String): Observable<restaurantUsers> {
    return this.http.get<restaurantUsers>(`${this.apiurl}/api/auth/restaurants/${email}/${password}`);
  }



  //Login Module //

  // 🔽 Existing JSON-server based methods (unchanged)
  private restUrl = 'http://localhost:8082/api/auth/restaurants';

  signUp(restaurant: restaurantUsers): Observable<restaurantUsers> {
    return this.http.post<restaurantUsers>(`${this.restUrl}/createRestaurant`, restaurant);
  }


  updateCustomer(id: number, restaurants: restaurantUsers): Observable<restaurantUsers> {
    return this.http.put<restaurantUsers>(`${this.restUrl}/${id}`, restaurants);
  }



  //extra functionality using json server
  getAllMenuItems(): Observable<any[]> {
    return this.http.get<any[]>('/api/auth/menu-items');
  }

  searchMenuItems(query: string): Observable<any[]> {
    return this.getAllMenuItems().pipe(
      map(items => items.filter(item => item.name.toLowerCase().includes(query.toLowerCase())))
    );
  }
}
