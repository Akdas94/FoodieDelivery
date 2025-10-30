// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { AuthService } from './auth.service';
// import { BehaviorSubject, Observable, throwError } from 'rxjs';
// import { map, tap, catchError } from 'rxjs/operators';
// import { UserCart, Cartitem } from './models/cart.model';
// @Injectable({ providedIn: 'root' })
// export class CartService {
//   private apiUrl = 'http://localhost:3000/cart';
//   private cartSubject = new BehaviorSubject<UserCart | null>(null);
//   public cart$ = this.cartSubject.asObservable();

//   constructor(private http: HttpClient, private auth: AuthService) {
//     this.auth.currentUser$.subscribe(user =>
//       user ? this.loadCart() : this.cartSubject.next(null)
//     );
//   }

//   private get userID(): number {
//     return this.auth.getUserId();
//   }

//   public loadCart(): void {
//     this.http.get<UserCart[]>(`${this.apiUrl}?userID=${this.userID}`)
//       .pipe(map(carts => carts[0] || null))
//       .subscribe(cart => this.cartSubject.next(cart));
//   }

// public addItem(item: Cartitem, restID: number, restaurantName: string): Observable<UserCart | null> {
//   const cart = this.cartSubject.value;

//   if (!cart) {
//     const newCart: Omit<UserCart, 'id'> = {
//       userID: this.userID,
//       restID,
//       restaurantName,
//       items: [item],
//       itemCount: item.quantity,
//       totalAmount: item.quantity * item.price
//     };
//     return this.http.post<UserCart>(this.apiUrl, newCart).pipe(
//       tap(c => this.cartSubject.next(c))
//     );
//   } else {
//     // ❌ Don't merge — check if item already exists
//     const alreadyExists = cart.items.some(i => i.itemID === item.itemID);
//     if (alreadyExists) {
//       return new Observable<UserCart>(observer => {
//         observer.next(cart); // return current cart without changes
//         observer.complete();
//       });
//     }

//     // ✅ Add new item only if it's not already in the cart
//     const updatedItems = [...cart.items, item];
//     return this.updateCart({ ...cart, items: updatedItems });
//   }
// }


//   public increaseQuantity(itemID: number): Observable<UserCart|null> {
//     const cart = this.cartSubject.value!;
//     const items = cart.items.map(i =>
//       i.itemID === itemID ? { ...i, quantity: i.quantity + 1 } : i
//     );
//     return this.updateCart({ ...cart, items });
//   }

//   public decreaseQuantity(itemID: number): Observable<UserCart | null> {
//     const cart = this.cartSubject.value!;
//     const items = cart.items
//       .map(i => i.itemID === itemID ? { ...i, quantity: i.quantity - 1 } : i)
//       .filter(i => i.quantity > 0);
//     return this.updateCart({ ...cart, items });
//   }

//   public removeItem(item: Cartitem): Observable<UserCart | null> {
//     const cart = this.cartSubject.value!;
//     const items = cart.items.filter(i => i.itemID !== item.itemID);
//     return this.updateCart({ ...cart, items });
//   }

//   public clearCart(): Observable<void> {
//     const cart = this.cartSubject.value;
//     if (cart?.id) {
//       return this.http.delete<void>(`${this.apiUrl}/${cart.id}`).pipe(
//         tap(() => this.cartSubject.next(null))
//       );
//     }
//     return new Observable<void>(observer => {
//       observer.next();
//       observer.complete();
//     });
//   }



//   private updateCart(cart: UserCart): Observable<UserCart | null> {
//     const updated: UserCart = {
//       ...cart,
//       itemCount: cart.items.reduce((sum, i) => sum + i.quantity, 0),
//       totalAmount: cart.items.reduce((sum, i) => sum + i.quantity * i.price, 0)
//     };

//     if (updated.items.length > 0) {
//       return this.http.put<UserCart>(`${this.apiUrl}/${updated.id}`, updated).pipe(
//         tap(c => this.cartSubject.next(c))
//       );
//     } else {
//       return this.http.delete<void>(`${this.apiUrl}/${updated.id}`).pipe(
//         tap(() => this.cartSubject.next(null)),
//         map(() => null)
//       );
//     }
//   }
// }


import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { UserCart, Cartitem } from './models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private apiUrl = 'http://localhost:8080/api/auth/carts';
  private cartSubject = new BehaviorSubject<UserCart | null>(null);
  public cart$ = this.cartSubject.asObservable();

  constructor(private http: HttpClient, private auth: AuthService) {
    this.auth.currentUser$.subscribe(user =>
      user ? this.loadCart() : this.cartSubject.next(null)
    );
  }

  private get userID(): number {
    return this.auth.getUserId();
  }

  public loadCart(): void {
    this.http.get<UserCart>(`${this.apiUrl}/customer/${this.userID}`)
      .pipe(
        catchError(err => {
          if (err.status === 404) {
            this.cartSubject.next(null);
            return of(null);
          }
          throw err;
        })
      )
      .subscribe(cart => {
        if (cart) this.cartSubject.next(cart);
      });
  }

  public increaseQuantity(cartItemId: number): Observable<UserCart | null> {
    return this.http.put<UserCart>(
      `${this.apiUrl}/customer/${this.userID}/items/${cartItemId}?quantity=1`,
      {}
    ).pipe(
      tap(cart => this.cartSubject.next(cart)),
      catchError(err => {
        // if backend returned 204, HttpClient will treat as error only if you expect body; to be safe handle 204 in subscribe
        console.error('Increase failed', err);
        return of(this.cartSubject.value);
      })
    );
  }

  // decrease by 1 (send delta -1)
  public decreaseQuantity(cartItemId: number): Observable<UserCart | null> {
    return this.http.put<UserCart>(
      `${this.apiUrl}/customer/${this.userID}/items/${cartItemId}?quantity=-1`,
      {}
    ).pipe(
      tap({
        next: (cart) => {
          if (cart && cart.items && cart.items.length > 0) {
            this.cartSubject.next(cart);
          } else {
            this.cartSubject.next(null);
          }
        },
        error: () => { /* handled in catchError below */ }
      }),
      catchError(err => {
        // If backend returned 204 (no content), HttpClient may treat it as success with null body or as error.
        if (err && err.status === 204) {
          this.cartSubject.next(null);
          return of(null);
        }
        console.error('Decrease failed', err);
        return of(this.cartSubject.value);
      })
    );
  }

  // add item (keep existing path you use to create)
  public addItem(item: Cartitem, restID: number, restaurantName: string): Observable<UserCart | null> {
    return this.http.post<UserCart>(
      `${this.apiUrl}/customer/${this.userID}/restaurant/${restID}/items/${item.menuItemId}?quantity=${item.quantity}`,
      {}
    ).pipe(
      tap(cart => {
        if (cart) {
          this.cartSubject.next(cart);
        } else {
          // defensive: if backend returns 204 or null, clear
          this.cartSubject.next(null);
        }
      }),
      catchError(err => {
        console.error('Add item failed', err);
        return of(this.cartSubject.value);
      })
    );
  }

  // remove item (DELETE endpoint)
  public removeItem(item: Cartitem): Observable<UserCart | null> {
    return this.http.delete<UserCart>(
      `${this.apiUrl}/customer/${this.userID}/items/${item.cartItemId}`,
      { observe: 'response' as const }
    ).pipe(
      tap(response => {
        if (response.status === 204) {
          this.cartSubject.next(null);
        } else {
          const cart = response.body as UserCart;
          if (cart && cart.items && cart.items.length > 0) {
            this.cartSubject.next(cart);
          } else {
            this.cartSubject.next(null);
          }
        }
      }),
      map(response => response.body || null),
      catchError(err => {
        if (err && err.status === 204) {
          this.cartSubject.next(null);
          return of(null);
        }
        console.error('Remove failed', err);
        return of(this.cartSubject.value);
      })
    );
  }



  public clearCart(): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/customer/${this.userID}`).pipe(
      tap(() => this.cartSubject.next(null))
    );
  }
}
