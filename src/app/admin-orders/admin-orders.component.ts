import { Component, OnInit } from '@angular/core';
import { AdminService } from '../admin.service';
import { Orders } from '../models/orders';
import { DeliveryAgent } from '../models/delivery-agent';

/**
 * Expected response interface for the agent assignment API call.
 */
interface AgentAssignmentResponse {
    success: string;
    message: string;
    agentName: string;
    orderId?: number;
}

@Component({
    selector: 'app-admin-orders',
    standalone: false,
    templateUrl: './admin-orders.component.html',
    styleUrl: './admin-orders.component.css'
})

export class AdminOrdersComponent implements OnInit {

    // UI State for success banner
    assignmentBanner = {
        show: false,
        agentName: '',
        orderID: 0
    };

    // Loading/Error State
    isLoading: boolean = true;
    error: string | null = null;
    agentError: string | null = null;

    // Data State
    activeTab: 'placed' | 'assigned' | 'delivered' = 'placed';

    orders: Orders[] = [];
    agents: DeliveryAgent[] = [];

    placedOrders: Orders[] = [];
    assignedOrders: Orders[] = [];
    deliveredOrders: Orders[] = [];

    // Interaction State
    availableAgents: DeliveryAgent[] = [];
    selectedAgent: { [orderID: number]: DeliveryAgent | null } = {};
    isAssigning: { [orderId: number]: boolean } = {};

    /**
     * @param {AdminService} adminService - Service to handle order and agent data operations.
     */
    constructor(private adminService: AdminService) { }

    /**
     * Lifecycle hook that is called after data-bound properties are initialized.
     * Fetches all necessary data (orders and agents) on component initialization.
     */
    ngOnInit(): void {
        this.fetchAllData();
    }

    /**
     * Sets the active order tab, triggering a change in the displayed list.
     * @param {'placed' | 'assigned' | 'delivered'} tab - The tab to activate.
     */
    setActiveTab(tab: 'placed' | 'assigned' | 'delivered'): void {
        this.activeTab = tab;
    }

    /**
     * Returns the appropriate list of orders based on the active tab.
     * @param {'placed' | 'assigned' | 'delivered'} tab - The current active tab.
     * @returns {Orders[]} The array of orders corresponding to the tab.
     */
    getOrdersForTab(tab: 'placed' | 'assigned' | 'delivered'): Orders[] {
        switch (tab) {
            case 'placed':
                return this.placedOrders;
            case 'assigned':
                return this.assignedOrders;
            case 'delivered':
                return this.deliveredOrders;
            default:
                return [];
        }
    }

    /**
     * Determines the Tailwind CSS color class (e.g., 'warning', 'primary', 'success') based on order status.
     * @param {string} status - The raw order status string.
     * @returns {string} The corresponding color class name.
     */
    getStatusColor(status: string): string {
        switch (this.normalizeStatus(status)) {
            case 'placed': 
                return 'warning';
            case 'out for delivery':
                return 'primary';
            case 'delivered': 
                return 'success';
            default: return 'secondary';
        }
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
     * Fetches all orders and available agents from the backend APIs concurrently.
     * Updates the component state and handles loading/error states.
     */
    private fetchAllData(): void {
        this.isLoading = true;
        this.error = null;

        // Fetch orders
        this.adminService.getAllOrders().subscribe({
            next: (data: Orders[]) => {
                this.orders = data;
                this.filterAndSortOrders(data);
            },
            error: (err) => {
                console.error('Error fetching orders:', err);
                this.error = 'Failed to load orders.';
            },
            complete: () => {
                this.isLoading = false;
            }
        });

        // Fetch only available agents for the assignment dropdown
        this.adminService.getAvailableAgents().subscribe({
            next: (data: DeliveryAgent[]) => {
                // Populate agents list with only 'available' agents
                this.availableAgents = data.filter(a => this.normalizeStatus(a.status) === 'available');
                this.agentError = null;
            },
            error: (err) => {
                console.error('Error fetching agents:', err);
                this.agentError = 'Failed to load available agents.';
            }
        });
    }

    /**
     * Filters the raw list of orders into separate lists (placed, assigned, delivered)
     * and sorts them by order date (most recent first).
     * @param {Orders[]} data - The raw list of all orders.
     */
    private filterAndSortOrders(data: Orders[]): void {
        const sortFn = (a: Orders, b: Orders) => new Date(b.orderDate as string | Date).getTime() - new Date(a.orderDate as string | Date).getTime();

        this.placedOrders = data
            .filter(o => this.normalizeStatus(o.status) === 'placed')
            .sort(sortFn);

        this.assignedOrders = data
            .filter(o => this.normalizeStatus(o.status) === 'out for delivery')
            .sort(sortFn);

        this.deliveredOrders = data
            .filter(o => this.normalizeStatus(o.status) === 'delivered')
            .sort(sortFn);
    }

    /**
     * Initiates the API call to assign a selected agent to a specific order.
     * Handles loading state and triggers a full data refresh upon success.
     * @param {number} orderID - The ID of the order to assign.
     */
    assignAgent(orderID: number): void {
        const selectedAgent = this.selectedAgent[orderID];
        const order = this.orders.find(o => o.orderID === orderID);

        if (!selectedAgent || !order || this.isAssigning[orderID]) {
            if (!selectedAgent) { console.error('No agent selected.'); }
            return;
        }

        this.isAssigning[orderID] = true; // Start loading state
        this.error = null; // Clear previous errors

        const assignmentPayload = {
            orderId: orderID,
            agentsId: selectedAgent.id
        };

        this.adminService.assignAgent(assignmentPayload.orderId, assignmentPayload.agentsId).subscribe({
            next: (response: any) => {
                // Refresh all data to get the authoritative, updated state from the server
                this.fetchAllData();

                this.showAssignmentSuccess(orderID, response.agentName || selectedAgent.name || 'Unknown Agent');
                this.isAssigning[orderID] = false;
            },
            error: (err) => {
                console.error('Assignment failed:', err);
                // Display user-friendly error message
                this.error = `Failed to assign agent to Order #${orderID}. Error: ${err.message || 'Server connection failed.'}`;
                this.isAssigning[orderID] = false;
            }
        });
    }

    /**
     * Displays the success banner for a brief period after a successful agent assignment.
     * @param {number} orderID - The ID of the order that was assigned.
     * @param {string} agentName - The name of the agent assigned.
     */
    private showAssignmentSuccess(orderID: number, agentName: string): void {
        // Clear the dropdown selection for this order
        this.selectedAgent[orderID] = null;

        this.assignmentBanner = {
            show: true,
            agentName: agentName,
            orderID: orderID
        };

        // Hide the banner after 4 seconds
        setTimeout(() => {
            this.assignmentBanner.show = false;
        }, 4000);
    }
}
