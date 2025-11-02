import { Component, Input, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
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
export class NavbarComponent implements OnInit, OnDestroy {
  @Input() cartItemsCount: number = 0;
  isMobileMenuOpen = false;
  searchQuery: string = '';
  searchResults: any[] = [];
  showDropdown = false;
  searchSubject = new Subject<string>();

  // --- Location Dropdown Properties ---
  showLocationDropdown: boolean = false;
  currentCity: string = 'Coimbatore'; // Default selected city
  majorCities: string[] = ['Coimbatore', 'Mumbai', 'Delhi', 'Pune', 'Nagpur', 'Bangalore', 'Chennai', 'Hyderabad'];
  // ------------------------------------

  navLinks = [
    { href: '/home', label: 'Home' },
    { href: '/restaurant', label: 'Restaurants' },
    { href: '/aboutus', label: 'About Us' },
    { href: '/contactus', label: 'Contact' }
  ];

  cart: UserCart | null = null;

  constructor(
    private router: Router,
    private authService: AuthService,
    private cartService: CartService,
    private menuService: MenuService,
    private elementRef: ElementRef 
  ) { }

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

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showLocationDropdown = false;
    }
  }

  ngOnDestroy(): void {
    // Required for cleanup if using document.addEventListener, but good practice to include.
  }

  // --- Location Dropdown Methods ---

  toggleLocationDropdown() {
    this.showLocationDropdown = !this.showLocationDropdown;
    if (this.showLocationDropdown) {
      this.showDropdown = false;
    }
  }

  selectCity(city: string) {
    this.currentCity = city;
    this.showLocationDropdown = false;
  }

  // ------------------------------------

  get cartItemCount(): number {
    return this.cart?.itemCount ?? 0;
  }

  onSearchChange(query: string) {
    this.showLocationDropdown = false;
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