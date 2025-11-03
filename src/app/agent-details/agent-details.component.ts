import { Component, OnInit } from '@angular/core';
import { DeliveryAgent } from '../models/delivery-agent';
import { AdminService } from '../admin.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-agent-details',
  standalone: false,
  templateUrl: './agent-details.component.html',
  styleUrl: './agent-details.component.css'
})
export class AgentDetailsComponent implements OnInit {

  /**
   * The list of delivery agents fetched from the service.
   */
  agents: DeliveryAgent[] = [];

  /**
   * @param {AdminService} adminService - Service to fetch delivery agent data.
   * @param {Router} router - Service to handle navigation.
   */
  constructor(private router : Router, private adminService: AdminService) { }

  /**
   * Lifecycle hook that is called after data-bound properties are initialized.
   * Fetches all delivery agents and sorts them by status on initialization.
   */
  ngOnInit(): void {
    // Fetches all agents. The response is sorted in the client-side for presentation.
    this.adminService.getAllAgents().subscribe((data: DeliveryAgent[]) => {
      this.agents = this.sortByStatusPriority(data);
    });
  }

  /**
   * Navigates to the agent dashboard view for the selected agent.
   * @param {number} agentID - The unique ID of the agent to view.
   */
  viewAgent(id: number): void {
    this.router.navigate(['/agent-dashboard', id]);
  }

  /**
   * Sorts the list of delivery agents, prioritizing 'busy' agents over 'available' agents.
   * Agents with other statuses are placed at the end.
   * @param {DeliveryAgent[]} data - The array of agents to sort.
   * @returns {DeliveryAgent[]} The sorted array of agents.
   */
  sortByStatusPriority(data: DeliveryAgent[]): DeliveryAgent[] {
    // Priority map: BUSY (1) comes before AVAILABLE (2)
    const statusPriority: { [key: string]: number } = {
      'busy': 1,
      'available': 2
    };
    return data.sort((a, b) => {
      const aPriority = statusPriority[(a.status || '').toLowerCase()] || 99;
      const bPriority = statusPriority[(b.status || '').toLowerCase()] || 99;
      return aPriority - bPriority;
    });
  }

  /**
   * Generates a deterministic avatar background color based on the agent's name.
   * This ensures the same agent name always gets the same color.
   * @param {string} name - The agent's name.
   * @returns {string} A hex color code.
   */
  getAvatarColor(name: string): string {
    const colors = ['#007bff', '#28a745', '#17a2b8', '#ffc107', '#dc3545'];
    // Use the character code of the first letter to select a consistent color index
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }
}
