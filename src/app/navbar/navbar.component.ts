import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { UserCart } from '../models/cart.model';
import { CartService } from '../cart.service';
import { MenuService } from '../menu.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  standalone: false
})
export class NavbarComponent implements OnInit {
  @Input() cartItemsCount: number = 0;
  isMobileMenuOpen = false;
  searchQuery: string = '';
  searchResults: any[] = [];
  showDropdown = false;
  searchSubject = new Subject<string>();

  navLinks = [
    { href: '/home', label: 'Home' },
    { href: '/restaurant', label: 'Restaurants' },
    { href: '/help', label: 'Help' },
    { href: '/aboutus', label: 'About Us' }
  ];

  cart: UserCart | null = null;

  constructor(
    private router: Router,
    private authService: AuthService,
    private cartService: CartService,
    private menuService: MenuService
  ) {}

  ngOnInit(): void {
    this.cartService.cart$.subscribe(c => this.cart = c);

    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(query => {
      if (query.trim()) {
        this.menuService.searchMenuItems(query).subscribe(results => {
          this.searchResults = results;
          this.showDropdown = true;
        });
      } else {
        this.searchResults = [];
        this.showDropdown = false;
      }
    });
  }

  get cartItemCount(): number {
    return this.cart?.itemCount ?? 0;
  }

  onSearchChange(query: string) {
    this.searchSubject.next(query);
  }

  onSelectItem(item: any) {
    this.showDropdown = false;
    this.router.navigate(['/restaurant', item.restaurantId]);
  }

  onCartClick() {
    this.navigateWithAuth('/cart');
  }

  onProfileClick() {
    this.navigateWithAuth('/profile');
  }

  navigateWithAuth(targetRoute: string) {
    if (this.authService.isAuthenticated()) {
      this.router.navigate([targetRoute]);
    } else {
      this.router.navigate(['/login'], { queryParams: { redirectTo: targetRoute } });
    }
  }
}





// import { Component, Input, OnInit } from '@angular/core';
// import { Router } from '@angular/router';
// import { AuthService } from '../auth.service';
// import { UserCart } from '../models/cart.model';
// import { CartService } from '../cart.service';

// @Component({
//   selector: 'app-navbar',
//   templateUrl: './navbar.component.html',
//   styleUrls: ['./navbar.component.css'],
//   standalone: false
// })
// export class NavbarComponent implements OnInit {
//   @Input() cartItemsCount: number = 0;
//   isMobileMenuOpen = false;

//   navLinks = [
//     { href: '/home', label: 'Home' },
//     { href: '/restaurant', label: 'Restaurants' },
//     { href: '/help', label: 'Help' },
//     { href: '/aboutus', label: 'About Us' }
//   ];
//   cart: UserCart | null = null;

//   constructor(private router: Router, private authService: AuthService, private cartService: CartService) { }

//   searchQuery: string = '';


//   ngOnInit(): void {
//     this.cartService.cart$.subscribe(c => this.cart = c);
//   }

//   get cartItemCount(): number {
//     return this.cart?.itemCount ?? 0;
//   }



//   onCartClick() {
//     this.navigateWithAuth('/cart');
//   }

//   onProfileClick() {
//     this.navigateWithAuth('/profile');
//   }

//   navigateWithAuth(targetRoute: string) {
//     if (this.authService.isAuthenticated()) {
//       this.router.navigate([targetRoute]);
//     } else {
//       this.router.navigate(['/login'], { queryParams: { redirectTo: targetRoute } });
//     }
//   }

  



// }

