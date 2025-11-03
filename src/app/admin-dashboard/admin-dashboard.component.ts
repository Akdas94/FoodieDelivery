import { Component, OnInit } from '@angular/core';
import { AdminService } from '../admin.service';
import { AdminDashboardDTO } from '../models/admin-dashboard.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: false,
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {

  // Customer & Restaurant Metrics
  totalCustomers: number = 0;
  totalRestaurants: number = 0;

  // Agent Metrics
  // NOTE: 'totalAgents' in component maps to 'totalDeliveryAgents' in DTO
  totalAgents: number = 0;
  busyAgents: number = 0;
  // Calculated field: totalAgents - busyAgents
  availableAgents: number = 0; 

  // Order Metrics
  totalOrders: number = 0;
  placedOrders: number = 0;
  deliveredOrders: number = 0;

  // Financial Metrics
  totalRevenue: number = 0;

  // State properties for loading and error handling
  isLoading: boolean = false;
  error: string | null = null;


  /**
   * @param {AdminService} adminService - Service to fetch dashboard metrics.
   */
  constructor(private adminService: AdminService) { }

  /**
   * Lifecycle hook that is called after data-bound properties are initialized.
   * Fetches the initial dashboard metrics.
   */
  ngOnInit(): void {
    this.fetchMetrics();
  }

  /**
   * Fetches the dashboard metrics from the AdminService and updates component properties.
   * Calculates the number of available agents.
   * Handles loading state and API errors.
   */
  private fetchMetrics(): void {
    this.isLoading = true;
    this.error = null; // Clear previous errors

    this.adminService.getDashboardMetrics().subscribe({
      next: (data: AdminDashboardDTO) => {
        // Map Customer & Restaurant Metrics
        this.totalCustomers = data.totalCustomers;
        this.totalRestaurants = data.totalRestaurants;

        // Map Order Metrics
        this.totalOrders = data.totalOrders;
        this.placedOrders = data.placedOrders;
        this.deliveredOrders = data.deliveredOrders;

        // Map Agent Metrics
        // Note: Using 'totalAgents' to match your HTML, mapping from DTO's 'totalDeliveryAgents'
        this.totalAgents = data.totalDeliveryAgents;
        this.busyAgents = data.busyAgents;

        // Calculate Available Agents
        this.availableAgents = this.totalAgents - this.busyAgents;

        // Map Financial Metrics
        this.totalRevenue = data.totalRevenue;

        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching dashboard metrics:', err);
        this.error = 'Failed to load data. Check API status and CORS configuration.';
        this.isLoading = false;

        // Reset all metrics on failure
        this.totalCustomers = 0;
        this.totalRestaurants = 0;
        this.totalAgents = 0;
        this.busyAgents = 0;
        this.availableAgents = 0;
        this.totalOrders = 0;
        this.placedOrders = 0;
        this.deliveredOrders = 0;
        this.totalRevenue = 0;
      }
    });
  }
}