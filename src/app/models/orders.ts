export interface Orders {
    id : string;
    orderID : number;
    userID : number;
    restID : number;
    items : {
        itemID : number;
        name : string;
        price : number;
        quantity : number;
        image : string;
        imageUrl : string;
    }[];
    totalAmount : number;
    totalItems : number;
    status : string;
    deliveryAddress : {
        type : string;
        fullAddress : string;
    };
    paymentMethod : number;
    orderDate : Date;
    agentName : string;
}