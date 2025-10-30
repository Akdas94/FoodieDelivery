import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { DeliveryAgent } from './models/delivery-agent';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private baseUrl = 'http://localhost:3000';
  
  constructor(private http : HttpClient) { }
  
  public isDeliveryPageActive = false;

  getOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/orders`);
  }

  getOrderById(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/orders/${id}`);
  }
  
  updateOrder(orderId: string, update: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/orders/${orderId}`, update);
  }

  getAgents(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/deliveryAgent`);
  }

  getActiveAgents(): Observable<DeliveryAgent[]> {
    return this.http.get<DeliveryAgent[]>(`${this.baseUrl}/deliveryAgent`).pipe(
      map((agents: DeliveryAgent[]) => agents.filter(agent =>
        agent.status === 'available' || agent.status === 'busy'
      ))
    );
  }
  
  getAgentById(agentId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/deliveryAgent/${agentId}`);
  }
  
  updateAgent(agentID: string, update: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/deliveryAgent/${agentID}`, update);
  }
  
  assignAgentToOrder(orderId: string, agentName: string, agentPhone: number, agentId: string): Observable<any> {
    const orderUpdate = {
      agentName,
      agentContact: agentPhone,
      orderDetails: {
        deliveryStatus: 'assigned'
      }
    };

    const agentUpdate = {
      agentStatus: 'busy',
      currentOrderId: orderId
    };

    const order$ = this.updateOrder(orderId, orderUpdate);
    const agent$ = this.updateAgent(agentId, agentUpdate);

    return forkJoin([order$, agent$]);
  }
  
  markOrderAsDelivered(orderId: string, agentId: string): Observable<any> {
    const orderUpdate = {
      orderDetails: {
        deliveryStatus: 'delivered'
      }
    };

    const agentUpdate = {
      agentStatus: 'available',
      currentOrderId: ''
    };

    const order$ = this.updateOrder(orderId, orderUpdate);
    const agent$ = this.updateAgent(agentId, agentUpdate);

    return forkJoin([order$, agent$]);
  }
}