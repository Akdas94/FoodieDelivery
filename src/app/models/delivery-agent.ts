export interface DeliveryAgent {
    agentID : string;
    name : string;
    phone : number;
    email : string;
    status : string;
    currentOrderID : number;
    todayEarning : number;
    totalEarning : number;
    totalDeliveries : number;
    rating : number;
    orders : {}[];
    id : string;
}