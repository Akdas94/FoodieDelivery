import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminDashboardDTO } from './models/admin-dashboard.model';
import { Orders } from './models/orders';
import { DeliveryAgent } from './models/delivery-agent';

// Base URL for the entire backend application
const BACKEND_BASE_URL = 'http://localhost:8082';

// Specific API endpoints derived from the base URL 
const DASHBOARD_API_BASE_URL = `${BACKEND_BASE_URL}/api/auth/admin/dashboard`;
const ORDERS_API_BASE_URL = `${BACKEND_BASE_URL}/api/auth/orders/admin`;
const AGENTS_API_BASE_URL = `${BACKEND_BASE_URL}/api/auth/admin/delivery-agents`;

@Injectable({
    providedIn: 'root'
})
export class AdminService {

    /**
     * @param {HttpClient} http - Angular's service for making HTTP requests.
     */
    constructor(private http: HttpClient) { }

    /**
     * Fetches core administration dashboard metrics (e.g., total customers, revenue, orders).
     * Maps to GET /api/admin/dashboard/metrics.
     * @returns {Observable<AdminDashboardDTO>} An observable containing the dashboard summary data.
     */
    getDashboardMetrics(): Observable<AdminDashboardDTO> {
        const url = `${DASHBOARD_API_BASE_URL}`;
        console.log('Fetching metrics from:', url);
        return this.http.get<AdminDashboardDTO>(url);
    }

    /**
     * Fetches a list of all orders, regardless of status.
     * Maps to GET /api/orders.
     * @returns {Observable<Orders[]>} An observable containing an array of all orders.
     */
    getAllOrders(): Observable<Orders[]> {
        const url = `${ORDERS_API_BASE_URL}`;
        console.log('Fetching orders from:', url);
        return this.http.get<Orders[]>(url);
    }

    /**
     * Fetches ALL delivery agents (Available and Busy) for the agent-details page.
     * Maps to GET /api/delivery-agents.
     * @returns {Observable<DeliveryAgent[]>} An observable containing an array of all delivery agents.
     */
    getAllAgents(): Observable<DeliveryAgent[]> {
        const url = AGENTS_API_BASE_URL;
        console.log('Fetching ALL agents from:', url);
        return this.http.get<DeliveryAgent[]>(url);
    }

    /**
     * Fetches ONLY available delivery agents, typically used for order assignment dropdowns.
     * Maps to GET /api/delivery-agents/available.
     * @returns {Observable<DeliveryAgent[]>} An observable containing an array of available agents.
     */
    getAvailableAgents(): Observable<DeliveryAgent[]> {
        const url = `${ORDERS_API_BASE_URL}/agents/available`;
        console.log('Fetching AVAILABLE agents from:', url);
        return this.http.get<DeliveryAgent[]>(url);
    }

    /**
     * Assigns a delivery agent to a placed order.
     * Maps to PUT /api/orders/assign.
     * @param {number} orderId - The ID of the order to be assigned.
     * @param {number} agentId - The ID of the agent to assign.
     * @returns {Observable<any>} An observable for the assignment response.
     */
    assignAgent(orderId: number, agentId: number): Observable<any> {
        const payload = {
            orderId: orderId,
            agentId: agentId
        };
        return this.http.put(`${ORDERS_API_BASE_URL}/assign`, payload);
    }
}
