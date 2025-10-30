import { Component, OnInit } from '@angular/core';
import { Orders } from '../models/orders';
import { DeliveryAgent } from '../models/delivery-agent';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-agent-dashboard',
  standalone: false,
  templateUrl: './agent-dashboard.component.html',
  styleUrl: './agent-dashboard.component.css'
})
export class AgentDashboardComponent implements OnInit {

  agent!: DeliveryAgent;
  currentOrder!: Orders | null;
  deliveryConfirmed = false;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) { }

  ngOnInit(): void {
    const agentId = this.route.snapshot.paramMap.get('id');
    if (!agentId) return;

    this.http.get<DeliveryAgent[]>(`http://localhost:3000/deliveryAgent?agentID=${agentId}`).subscribe(agentData => {
      if (!agentData || agentData.length === 0) return;
      this.agent = agentData[0];

      if (this.agent.status === 'busy' && this.agent.currentOrderID) {
        this.http.get<Orders[]>(`http://localhost:3000/orders`).subscribe(orderData => {
          this.currentOrder = orderData.find(order =>
            order.orderID === this.agent.currentOrderID &&
            order.status === 'out for delivery'
          ) || null;
        });
      } else {
        this.currentOrder = null;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/agent-details']);
  }

  markAsDelivered(order: Orders): void {
    const updatedOrder = {
      ...order,
      status: 'delivered'
    };

    // Step 1: Update the order status in orders DB
    this.http.patch(`http://localhost:3000/orders/${order.id}`, updatedOrder).subscribe(() => {

      // Step 2: Update the matching order inside agent.orders array
      const updatedOrders = (this.agent.orders as Orders[]).map(o =>
        o.orderID === order.orderID ? { ...o, status: 'delivered' } : o
      );

      // Step 3: Calculate 15% of totalAmount
      const bonus = Math.round(order.totalAmount * 0.15);

      // Step 4: Update agent DB with todayEarning and totalEarning
      const updatedAgent = {
        ...this.agent,
        status: 'available',
        currentOrderID: 0,
        todayEarning: (this.agent.todayEarning || 0) + bonus,
        totalEarning: (this.agent.totalEarning || 0) + bonus,
        totalDeliveries: (this.agent.totalDeliveries || 0) + 1,
        orders: updatedOrders
      };

      this.http.patch(`http://localhost:3000/deliveryAgent/${this.agent.id}`, updatedAgent).subscribe(() => {
        this.showDeliveryAnimation();
        setTimeout(() => {
          this.deliveryConfirmed = false;
          this.ngOnInit();
        }, 3000);
      });
    });
  }

  showDeliveryAnimation(): void {
    this.deliveryConfirmed = true;
    setTimeout(() => {
      this.deliveryConfirmed = false;
    }, 6000);
  }
}
