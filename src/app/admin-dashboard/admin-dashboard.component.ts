import { Component } from '@angular/core';
import { Orders } from '../models/orders';
import { DeliveryAgent } from '../models/delivery-agent';
import { AdminService } from '../admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: false,
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent {

  orders: Orders[] = [];
  agents: DeliveryAgent[] = [];

  totalOrders: number = 0;
  pendingOrders: number = 0;
  deliveredOrders: number = 0;
  totalAgents: number = 0;
  busyAgents: number = 0;

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.adminService.getOrders().subscribe((data: Orders[]) => {
      this.totalOrders = data.length;
      this.pendingOrders = data.filter(o => o.status === "placed").length;
      this.deliveredOrders = data.filter(o => o.status === "delivered").length;
    });

    this.adminService.getAgents().subscribe((data: DeliveryAgent[]) => {
      this.totalAgents = data.length;
      this.busyAgents = data.filter(a => a.status === 'busy').length;
    });
  }

}
