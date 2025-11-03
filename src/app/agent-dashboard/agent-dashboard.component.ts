import { Component, OnInit } from '@angular/core';
import { Orders } from '../models/orders';
import { DeliveryAgent } from '../models/delivery-agent';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-agent-dashboard',
  standalone: false,
  templateUrl: './agent-dashboard.component.html',
  styleUrls: ['./agent-dashboard.component.css']
})
export class AgentDashboardComponent implements OnInit {

  agent: DeliveryAgent | null = null;
  currentOrder: Orders | null = null;
  deliveryConfirmed = false;
  currentOrderMessage: string | null = null;

  private backendBaseUrl1 = 'http://localhost:8082/api/auth/admin';
  private backendBaseUrl2 = 'http://localhost:8082/api/auth/orders';

  /**
   * @param {ActivatedRoute} route - The active route service for accessing parameters.
   * @param {HttpClient} http - The HTTP client for making API requests.
   * @param {Router} router - The router service for navigation.
   */
  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) { }

  /**
   * Lifecycle hook to initialize the component.
   * Fetches the agent details based on the route ID and loads the current assigned order, if any.
   */
  ngOnInit(): void {
    const agentId = this.route.snapshot.paramMap.get('id');
    if (!agentId) return;

    // Use Spring backend endpoint for agent details
    this.http.get<DeliveryAgent>(`${this.backendBaseUrl1}/delivery-agents/${agentId}`).subscribe(agentData => { // required url : http://localhost:8082/api/auth/admin/delivery-agents
      if (!agentData) return;
      this.agent = agentData;

      if (this.agent.currentOrderID) {
        // Fetch order details from Spring endpoint
        this.http.get<any>(`${this.backendBaseUrl2}/admin/${this.agent.currentOrderID}`).subscribe(orderData => { // required url : http://localhost:8082/api/auth/orders/admin
          if (!orderData) {
            this.currentOrder = null;
            return;
          }

          // Map backend OrdersDetailsDTO to front-end Orders model
          this.currentOrder = this.mapOrder(orderData);
        }, () => {
          this.currentOrder = null;
        });
      } else {
        this.currentOrder = null;
      }
    }, () => {
      // error loading agent
      this.agent = null;
      this.currentOrder = null;
    });
  }

  /**
   * Normalizes status strings by trimming, lowercasing, and replacing underscores with spaces.
   * @param {string | undefined} s - The status string to normalize.
   * @returns {string} The normalized status string.
   */
  private normalizeStatus(s?: string): string {
    return (s || '').toString().trim().toLowerCase().replace(/_/g, ' ');
  }

  /**
   * Navigates the user back to the agent details view.
   */
  goBack(): void {
    this.router.navigate(['/agent-details']); // required url : http://localhost:8082/api/auth/admin/delivery-agents
  }

  /**
   * Toggles the state property to display the delivery confirmation animation for a fixed duration.
   */
  showDeliveryAnimation(): void {
    // Set the flag to true to display the animation DIV
    this.deliveryConfirmed = true;

    // Animation will be visible for 3 seconds
    const ANIMATION_DISPLAY_TIME = 3000;

    setTimeout(() => {
      // Reset the flag to hide the animation DIV after 3 seconds
      this.deliveryConfirmed = false;
    }, ANIMATION_DISPLAY_TIME);
  }

  /**
   * Submits the order delivery confirmation to the backend API.
   * It triggers a delivery animation and then refreshes the agent's current order status after the animation completes.
   * @param {Orders | null} order - The order object to mark as delivered.
   */
  markAsDelivered(order: Orders | null): void {
    if (!order || !this.agent || !this.agent.id) return;

    const orderId = order.id ?? order.orderID;
    const agentId = this.agent.id;
    const ANIMATION_DURATION_MS = 2500; // Delay set for 2.5 seconds (within 2-3s range)

    const payload = {
      orderId: Number(orderId),
      agentId: agentId
    };

    this.http.put(`${this.backendBaseUrl2}/admin/${orderId}/deliver`, payload).subscribe(() => { // required url : http://localhost:8082/api/auth/orders/admin/{orderId}/deliver

      // 1. START ANIMATION IMMEDIATELY (will run for 3000ms)
      this.showDeliveryAnimation();

      // 2. DELAY STATE UPDATES
      // Wait 2.5 seconds BEFORE clearing the order card content.
      setTimeout(() => {
        // 🔄 Re-fetch updated agent details
        this.http.get<DeliveryAgent>(`${this.backendBaseUrl1}/delivery-agents/${agentId}`).subscribe(updatedAgent => { // required url : http://localhost:8082/api/auth/admin/delivery-agents/2
          this.agent = updatedAgent;

          // ✅ Clear current order state in the UI
          if (!updatedAgent.currentOrderID) {
            this.currentOrder = null;
            this.currentOrderMessage = 'No current order assigned.';
          } else {
            // Optional fallback: re-fetch order if still assigned 
            this.http.get<any>(`${this.backendBaseUrl2}/admin/${updatedAgent.currentOrderID}`).subscribe(orderData => { // required url : http://localhost:8082/api/auth/orders/admin/{orderId}
              this.currentOrder = this.mapOrder(orderData);
            });
          }

          // ⏳ Clear temporary message after the state is fully updated
          setTimeout(() => {
            this.currentOrderMessage = null;
          }, 500);
        });
      }, ANIMATION_DURATION_MS);

    }, err => {
      console.error('Failed to mark delivered', err);
      try { console.error('Server error payload:', err.error); } catch (e) { /* ignore */ }
    });
  }

  /**
   * Maps a raw data object received from the backend API to the local Orders model structure.
   * This handles various potential naming conventions and ensures type safety for the front end.
   * @param {any} orderData - The raw order data object from the API response.
   * @returns {Orders} The mapped Orders object.
   */
  private mapOrder(orderData: any): Orders {
    return {
      id: orderData.orderId ?? orderData.id ?? null,
      orderID: orderData.orderId ?? orderData.id,
      status: (orderData.orderStatus ?? orderData.status ?? 'Unknown')?.toString(),
      restaurantName: orderData.restaurantName ?? '',
      pickupAddress: orderData.restaurantAddress ?? '',
      customerName: orderData.customerName ?? '',
      dropAddress: orderData.customerAddress ?? orderData.dropAddress ?? '',
      items: (orderData.items || []).map((it: any) => ({
        itemID: it.id ?? 0,
        name: it.name,
        price: it.unitPrice ?? 0,
        quantity: it.quantity ?? 1
      })),
      totalItems: (orderData.items || []).length,
      totalAmount: orderData.totalAmount ?? 0,
      orderDate: orderData.orderDate ?? '',
      agentName: orderData.agentName ?? ''
    } as Orders;
  }
}
