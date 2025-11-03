// export interface Orders {
//     id : string;
//     orderID : number;
//     userID : number;
//     restID : number;
//     items : {
//         itemID : number;
//         name : string;
//         price : number;
//         quantity : number;
//         image : string;
//         imageUrl : string;
//     }[];
//     totalAmount : number;
//     totalItems : number;
//     status : string;
//     deliveryAddress : {
//         type : string;
//         fullAddress : string;
//     };
//     paymentMethod : number;
//     orderDate : Date;
//     agentName : string;
// }

import { Cartitem } from './cart.model';

// Order model definition
export interface Orders {

    id?: number;
    orderID: number;
    status: string;
    restaurantName: string;
    pickupAddress: any; //(Restaurant Address)
    customerName : string;
    dropAddress : string; //(Customer Address)
    items: Cartitem[];
    totalItems: number;
    totalAmount: number;
    orderDate: string;
    agentName : string;   
}
