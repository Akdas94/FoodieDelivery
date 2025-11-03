import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RestaurantService } from './restaurant.service';
// import { Restaurant } from '../restaurant-dashboard/restaurantdb';
import { restaurantUsers } from '../restaurantUsers';

@Component({
  selector: 'app-restaurant',
  standalone: false,
  templateUrl: './restaurant.component.html',
  styleUrl: './restaurant.component.css'
})
export class RestaurantComponent implements OnInit {
  restaurants: any[] = [];
  id!: number;
  selectedRestaurantName!: string;
  selectedMenuItems: any;

  constructor(
    private restaurantService: RestaurantService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.restaurantService.getRestaurants().subscribe(data => {// Fetch restaurants
      this.restaurants = data;  // Store the fetched restaurants
    });
  }

  // ✅ Added logic to fetch menu items when a restaurant is clicked
  onRestaurantClick(restaurant: restaurantUsers): void {
    this.selectedRestaurantName = restaurant.name; // Store selected restaurant name
    this.restaurantService.getMenuItemsByRestaurantId(restaurant.id).subscribe(menu => { // Fetch menu items
      this.selectedMenuItems = menu;   // Store fetched menu items
    });
  }
}

