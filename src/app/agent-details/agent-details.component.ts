import { Component } from '@angular/core';
import { DeliveryAgent } from '../models/delivery-agent';
import { AdminService } from '../admin.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-agent-details',
  standalone: false,
  templateUrl: './agent-details.component.html',
  styleUrl: './agent-details.component.css'
})
export class AgentDetailsComponent {
    
  agents: DeliveryAgent[] = [];

  constructor(private adminService: AdminService, private router: Router) { }

  ngOnInit(): void {
    this.adminService.getAgents().subscribe((data: DeliveryAgent[]) => {
      this.agents = this.sortByStatusPriority(data);
    });
  }

  viewAgent(agentID: string): void {
    this.router.navigate(['/agent-dashboard', agentID]);
  }

  sortByStatusPriority(data: DeliveryAgent[]): DeliveryAgent[] {
    const statusPriority: { [key: string]: number } = {
      'available': 1,
      'busy': 2
    };
    return data.sort((a, b) => {
      const aPriority = statusPriority[a.status] || 99;
      const bPriority = statusPriority[b.status] || 99;
      return aPriority - bPriority;
    });
  }

  getAvatarColor(name: string): string {
    const colors = ['#007bff', '#28a745', '#17a2b8', '#ffc107', '#dc3545'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }
}
