import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { MenuItem } from './restaurant-dashboard/restaurantdb';

// export interface MenuItem {
//   items: any;
//   Itemid: number;
//   name: string;
//   price: number;
//   image_url: string;
//   restaurantId: number;
// }



@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private baseUrl = 'http://localhost:3000';
  private apiurl = "http://localhost:8080"
  constructor(private http: HttpClient) { }


  getRestaurants(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiurl}/api/auth/restaurants/getAllRestaurants`);
  }

  getMenus(restaurantId: number): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.apiurl}/api/auth/menu-items/getMenuItemsByRestaurantId/restaurant/${restaurantId}`);

  }

  getAllMenuItems(): Observable<MenuItem[]> {
    return this.http.get<any[]>(`${this.baseUrl}/menus`).pipe(
      map((menus: any[]) => {
        return menus.flatMap(menu =>
          (menu.items || []).map((item: any) => ({
            ...item,
            restaurantId: menu.restaurantId
          }))
        );
      }),
      catchError(() => of([]))
    );
  }

  searchMenuItems(query: string): Observable<MenuItem[]> {
    return this.getAllMenuItems().pipe(
      map(items =>
        items.filter(item =>
          item.name.toLowerCase().includes(query.toLowerCase())
        )
      )
    );
  }
}


