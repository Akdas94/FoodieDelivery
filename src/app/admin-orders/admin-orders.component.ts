import { Component } from '@angular/core';
import { Orders } from '../models/orders';
import { DeliveryAgent } from '../models/delivery-agent';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-orders',
  standalone: false,
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.css'
})
export class AdminOrdersComponent {

  agentAssignedSuccess = false;
  assignmentBanner = {
    show: false,
    agentName: '',
    orderID: 0
  };

  activeTab: 'pending' | 'assigned' | 'delivered' = 'pending';

  orders: Orders[] = [];
  agents: DeliveryAgent[] = [];
  selectedAgent: { [orderID: number]: any } = {};
  pendingOrders: Orders[] = [];
  assignedOrders: Orders[] = [];
  deliveredOrders: Orders[] = [];
  assignedAnimation: { [orderId: number]: boolean } = {};

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.fetchOrders();
    this.fetchAvailableAgents();
  }

  setActiveTab(tab: 'pending' | 'assigned' | 'delivered') {
    this.activeTab = tab;
  }

  getOrdersForTab(tab: 'pending' | 'assigned' | 'delivered'): Orders[] {
    switch (tab) {
      case 'pending':
        return this.pendingOrders;
      case 'assigned':
        return this.assignedOrders;
      case 'delivered':
        return this.deliveredOrders;
      default:
        return [];
    }
  }

  fetchOrders(): void {
    this.http.get<Orders[]>('http://localhost:3000/orders').subscribe(data => {
      this.orders = data;
      // this.pendingOrders = data.filter(o => o.status === 'placed');
      // this.assignedOrders = data.filter(o => o.status === 'out for delivery');
      // this.deliveredOrders = data.filter(o => o.status === 'delivered');


      this.pendingOrders = data
        .filter(o => o.status === 'placed')
        .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());

      this.assignedOrders = data
        .filter(o => o.status === 'out for delivery')
        .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());

      this.deliveredOrders = data
        .filter(o => o.status === 'delivered')
        .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());

    });
  }

  fetchAvailableAgents(): void {
    this.http.get<DeliveryAgent[]>('http://localhost:3000/deliveryAgent?status=available').subscribe(data => {
      this.agents = data;
    });
  }

  assignAgent(orderID: number, agent: DeliveryAgent): void {
    if (!agent?.agentID) return;

    const order = this.orders.find(o => o.orderID === orderID);
    if (!order?.id) return;

    const orderUpdate = {
      agentID: agent.agentID,
      agentName: agent.name,
      status: 'out for delivery'
    };

    this.http.patch(`http://localhost:3000/orders/${order.id}`, orderUpdate).subscribe({
      next: () => {
        this.http.get<DeliveryAgent[]>(`http://localhost:3000/deliveryAgent?agentID=${agent.agentID}`).subscribe({
          next: (agentList: DeliveryAgent[]) => {
            const fullAgent = agentList[0];
            if (!fullAgent?.id) return;

            const newOrderEntry = {
              orderID: order.orderID,
              status: 'out for delivery',
              items: order.items,
              totalAmount: order.totalAmount
            };

            const agentUpdate = {
              status: 'busy',
              currentOrderID: order.orderID,
              orders: [...(fullAgent.orders || []), newOrderEntry]
            };

            this.http.patch(`http://localhost:3000/deliveryAgent/${fullAgent.id}`, agentUpdate).subscribe({
              next: () => {
                this.fetchOrders();
                this.fetchAvailableAgents();
                this.selectedAgent[orderID] = null;

                this.assignedAnimation[orderID] = true;
                this.assignmentBanner = {
                  show: true,
                  agentName: agent.name,
                  orderID: order.orderID
                };

                setTimeout(() => {
                  this.assignedAnimation[orderID] = false;
                  this.assignmentBanner.show = false;
                }, 4000);
              }
            });
          }
        });
      }
    });
  }


}
