// import { Injectable } from '@angular/core';

 import { restaurantUsers } from './restaurantUsers';
 import { Admin } from './models/admin.model';
 import { HttpClient, HttpClientModule } from '@angular/common/http';
 import { Observable } from 'rxjs';

// @Injectable({ providedIn: 'root' })
// export class AuthService {
//   private currentUserSubject = new BehaviorSubject<User | null>(null);
//   public currentUser$ = this.currentUserSubject.asObservable();

//   constructor(private http:HttpClient) {
//     const saved = localStorage.getItem('currentUser');
//     if (saved) {
//       try {
//         this.currentUserSubject.next(JSON.parse(saved));
//       } catch { }
//     }
//   }

//   login(user: User): void {
//     this.currentUserSubject.next(user);
//     localStorage.setItem('currentUser', JSON.stringify(user));
//   }

//   logout(): void {
//     this.currentUserSubject.next(null);
//     localStorage.removeItem('currentUser');
//   }

//   getCurrentUser(): User | null {
//     return this.currentUserSubject.value;
//   }

//   /** Returns numeric userID, or throws if not logged in */
//   getUserId(): number {
//     const u = this.currentUserSubject.value;
//     if (!u) {
//       throw new Error('User not authenticated');
//     }
//     return u.userID;
//   }

//   isAuthenticated(): boolean {
//     return this.currentUserSubject.value !== null;
//   }





//   // for restaurant login
//   private restisLoggedIn = false;
//   private currentRestUser: restaurantUsers | null = null;

//   restLogin(restaurant: restaurantUsers) {
//     this.restisLoggedIn = true;
//     this.currentRestUser = restaurant;
//   }

//   restLogout() {
//     this.restisLoggedIn = false;
//     this.currentRestUser = null;
//   }

//   getCurrentRestUser(): restaurantUsers | null {
//     return this.currentRestUser;
//   }

//   restisAuthenticated(): boolean {
//     return this.restisLoggedIn;
//   }



//   //for admin login
//   private adminisLoggedIn = false;
//   private currentAdminUser: Admin | null = null;

//   adminLogin(admin: Admin) {
//     this.adminisLoggedIn = true;
//     this.currentAdminUser = admin;
//   }
//   adminLogout() {
//     this.adminisLoggedIn = false;
//     this.currentAdminUser = null;
//   }

//   getAdminByEmail(email: string): Observable<Admin[]> {
//     return this.http.get<Admin[]>(`http://localhost:3000/admin?aEmail=${email}`);
//   }
// }

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { User } from './user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // setCurrentUser(arg0: { email: any; }) {
  //   throw new Error('Method not implemented.');
  // }

  setCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http:HttpClient) {
    const saved = localStorage.getItem('currentUser');
    if (saved) {
      try {
        this.currentUserSubject.next(JSON.parse(saved));
      } catch { }
    }
  }

  login(user: User): void {
    this.currentUserSubject.next(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  logout(): void {
    this.currentUserSubject.next(null);
    localStorage.removeItem('jwtToken');       // Remove token
    localStorage.removeItem('currentUser');    // Remove user info
  }


  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /** Returns numeric userID, or throws if not logged in */
  getUserId(): number {
    const u = this.currentUserSubject.value;

    if (!u || u.id === undefined) {
      throw new Error('User not authenticated or ID missing');
    }

    return u.id;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }





  // for restaurant login 
  private restisLoggedIn = false;
  private currentRestUser: restaurantUsers | null = null;

  restLogin(restaurant: restaurantUsers) {
    this.restisLoggedIn = true;
    this.currentRestUser = restaurant;
  }

  restLogout() {
    this.restisLoggedIn = false;
    this.currentRestUser = null;
  }

  getCurrentRestUser(): restaurantUsers | null {
    return this.currentRestUser;
  }

  restisAuthenticated(): boolean {
    return this.restisLoggedIn;
  }

  setToken(token: string): void {
    localStorage.setItem('jwtToken', token);
  }

  getToken(): string | null {
    return localStorage.getItem('jwtToken');
  }

  


   private adminisLoggedIn = false;
  private currentAdminUser: Admin | null = null;

  adminLogin(admin: Admin) {
   this.adminisLoggedIn = true;
     this.currentAdminUser = admin;
   }
  adminLogout() {
     this.adminisLoggedIn = false;
     this.currentAdminUser = null;
   }

   getAdminByEmail(email: string): Observable<Admin[]> {
     return this.http.get<Admin[]>(`http://localhost:3000/admin?aEmail=${email}`);
   }

  

}
