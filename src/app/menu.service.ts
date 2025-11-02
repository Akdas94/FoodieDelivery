import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { MenuItem } from './restaurant-dashboard/restaurantdb';
import { SearchMenuItem } from './models/searchmenuitem';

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
    return this.http.get<any[]>(`${this.apiurl}/menus`).pipe(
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

  searchMenuItems(query: string): Observable<SearchMenuItem[]> {
    if (!query.trim()) {
      return of([]); // Return an empty observable if query is empty
    }
    
    // Set up query parameters to send the search term to Spring
    let params = new HttpParams().set('query', query);
    
    return this.http.get<SearchMenuItem[]>(`${this.apiurl}/menu-items/search`, { params: params })
      .pipe(
        catchError(error => {
          console.error('Menu Search Error:', error);
          // Return empty array on error, or handle DataNotFoundException from Spring
          return of([]); 
        })
      );
  }
}


