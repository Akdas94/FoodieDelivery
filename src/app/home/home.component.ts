import { Component, OnInit } from '@angular/core';
import { RestaurantService } from '../restaurant/restaurant.service';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderService } from '../orders.service';
import { AuthService } from '../auth.service';
import { Order } from '../models/order.model';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  latestOrder: Order | null = null;
  showSnackbar = false;

  restaurants: any[] = [];
  id!: number;

  constructor(
    private route: ActivatedRoute,
    private restaurantService: RestaurantService,
    private router: Router,
    private orderService: OrderService,
    private auth: AuthService
  ) { }

  ngOnInit(): void {
    // 1. Fetch all restaurants
    this.restaurantService.getRestaurants().subscribe((data) => {
      this.restaurants = data;
    });

    // 2. Handle Snackbar for latest order status
    const userID = this.auth.getUserId();
    // Check if the 'newOrderPlaced' flag is set (usually set after checkout)
    const orderPlacedFlag = localStorage.getItem('newOrderPlaced');

    if (orderPlacedFlag === 'true') {
      this.orderService.getOrdersByUser(userID).subscribe((orders) => {
        if (orders.length > 0) {
          // Find the latest order by date for status tracking
          this.latestOrder = orders.sort(
            (a, b) =>
              new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
          )[0];

          if (this.latestOrder) {
            // Show snackbar for any status of the latest order
            this.showSnackbar = true;
            // Clear the flag so the snackbar doesn't reappear on every home visit
            localStorage.removeItem('newOrderPlaced');

            // Auto-hide the snackbar after 6 seconds
            setTimeout(() => (this.showSnackbar = false), 6000);
          }
        }
      });
    }
  }
}
