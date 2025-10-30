// import { Component, OnInit } from '@angular/core';
// import { Router } from '@angular/router';
// import { AuthService } from '../auth.service';
// import { CartService } from '../cart.service';
// import { OrderService } from '../orders.service';

// @Component({
//   selector: 'app-checkout',
//   templateUrl: './checkout.component.html',
//   styleUrls: ['./checkout.component.css'],
//   standalone: false
// })
// export class CheckoutComponent implements OnInit {
//   // Data Members
//   customerAddresses: any[] = [];    // Array to hold customer addresses
//   cartDetails: any;                 // Object to hold cart details
//   totalAmountWithGST: number = 0;   // Total amount including GST and delivery fee
//   deliveryFee: number = 0;          // Delivery fee
//   gstPercentage: number = 0.18;     // GST percentage (18%)

//   currentUserId: number | null = null; // Current logged-in user ID
//   customerData: any;                  // Object to hold customer data

//   selectedAddress: any;                             // Currently selected address
//   showAddressForm: boolean = false;                 // Flag to show/hide address form
//   newAddress: any = { type: '', fullAddress: '' }; // New address object

//   editingAddress: any = null;       // Address being edited
//   originalAddress: any = null;      // Original address before editing

//   //payment methods
//   paymentOptions = [
//     { id: 1, type: 'Credit/Debit Card', class: 'bi bi-credit-card', comment: 'Visa, Mastercard, Rupay' },
//     { id: 2, type: 'UPI', class: 'bi bi-qr-code', comment: 'Google Pay, PhonePe, Paytm' },
//     { id: 3, type: 'Cash on Delivery', class: 'bi bi-truck', comment: 'Pay when you receive your order' }
//   ];

//   selectedPaymentMethod: number | null = null;  // Selected payment method ID

//   // Dependency Injection via constructor
//   constructor(
//     private orderService: OrderService,
//     private authService: AuthService,
//     private router: Router,
//     private cartService: CartService
//   ) { }

//   // On component initialization Lifecycle hook
//   ngOnInit(): void {
//     this.currentUserId = this.authService.getUserId();

//     if (this.currentUserId) {
//       this.fetchCustomerData(this.currentUserId);
//       this.fetchCartData(this.currentUserId);
//     } else {
//       console.error("No user is logged in. Please log in to view checkout.");
//     }
//   }

//   // Fetch customer data including addresses 
//   fetchCustomerData(userId: number): void {
//     this.orderService.getCustomer(userId).subscribe(
//       customers => {
//         if (customers && customers.length > 0) {
//           this.customerData = customers[0];
//           this.customerAddresses = this.customerData.address;
//           if (this.customerAddresses.length > 0) {
//             this.selectedAddress = this.customerAddresses.find(addr => addr.isDefault) || this.customerAddresses[0];
//           }
//         }
//       },
//       error => {
//         console.error('Error fetching customer addresses:', error);
//       }
//     );
//   }

//   // Fetch cart details for the current user
//   fetchCartData(userId: number): void {                 // Fetch cart details
//     this.orderService.getCart(userId).subscribe(        // subscribe to the cart observable
//       carts => {                                        // on success
//         if (carts && carts.length > 0) {               
//           this.cartDetails = carts[0];
//           this.calculateFinalTotal();
//         }
//       },
//       error => {
//         console.error('Error fetching cart details:', error);
//       }
//     );
//   }

//   // Calculate total amount including GST and delivery fee
//   calculateFinalTotal(): void {
//     if (this.cartDetails && this.cartDetails.totalAmount) {
//       const subtotal = this.cartDetails.totalAmount;
//       const gstAmount = subtotal * this.gstPercentage;
//       this.totalAmountWithGST = subtotal + gstAmount + this.deliveryFee;
//     }
//   }

//   // Address Management Methods
//   selectAddress(address: any): void {
//     this.selectedAddress = address;
//   }

//   //Edit address
//   editAddress(address: any): void {
//     this.editingAddress = { ...address };
//     this.originalAddress = address;
//     this.showAddressForm = false;
//   }

//   // Save edited address
//   saveEditedAddress(): void {
//     if (this.editingAddress.type && this.editingAddress.fullAddress && this.currentUserId) {
//       const index = this.customerAddresses.findIndex(addr => addr === this.originalAddress);
//       if (index !== -1) {
//         this.customerAddresses[index] = this.editingAddress;
//         this.updateAddressesInDb();
//       }
//       this.cancelEdit();
//     }
//   }

//   // Cancel editing address
//   cancelEdit(): void {
//     this.editingAddress = null;
//     this.originalAddress = null;
//   }

//   // Save new address
//   saveNewAddress(): void {
//     if (this.newAddress.type && this.newAddress.fullAddress && this.currentUserId) {
//       this.newAddress.isDefault = false;
//       this.customerAddresses.push(this.newAddress);
//       this.updateAddressesInDb();
//       this.newAddress = { type: '', fullAddress: '' };
//       this.showAddressForm = false;
//     }
//   }

//   // Update addresses in the database
//   updateAddressesInDb(): void {
//     const updatedCustomer = {
//       ...this.customerData,
//       address: this.customerAddresses
//     };

//     // Call OrderService to update customer addresses
//     this.orderService.updateCustomerAddress(this.customerData.id, updatedCustomer).subscribe(
//       response => {
//         console.log('Addresses updated successfully:', response);
//         this.customerAddresses = response.address;
//         this.selectedAddress = this.customerAddresses.find(addr =>
//           addr.fullAddress === this.selectedAddress.fullAddress && addr.type === this.selectedAddress.type) || this.customerAddresses[0];
//       },
//       error => {
//         console.error('Error updating addresses:', error);
//       }
//     );
//   }

//   // Payment Method Selection Methods 
//   onPlaceOrder(): void {

//     // Validate necessary data
//     if (!this.cartDetails || !this.currentUserId || !this.selectedAddress || !this.selectedPaymentMethod) {
//       alert('Please ensure you have items in your cart, an address, and a payment method selected.');
//       return;
//     }

//     // Create order object
//     const newOrder = {
//       orderID: new Date().getTime(),
//       userID: this.currentUserId,
//       restID: this.cartDetails.restID,
//       items: this.cartDetails.items,
//       totalAmount: this.totalAmountWithGST,
//       totalItems: this.cartDetails.itemCount,
//       status: 'placed',
//       deliveryAddress: this.selectedAddress,
//       paymentMethod: this.selectedPaymentMethod,
//       orderDate: new Date().toISOString(),
//       restaurantName: this.cartDetails.restaurantName
//     };

//     // Place order via OrderService
//     this.orderService.placeOrder(newOrder).subscribe(
//       response => {
//         console.log('Order placed successfully:', response);
//         localStorage.setItem('newOrderPlaced', 'true');
//         this.cartService.clearCart().subscribe();
//         alert('✅ Order placed successfully!');
//         this.router.navigate(['/home']);
//       },
//       error => {
//         console.error('Error placing order:', error);
//         alert('Failed to place order. Please try again.');
//       }
//     );
//   }
// }

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { CartService } from '../cart.service';
import { OrderService } from '../orders.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css'],
  standalone: false
})
export class CheckoutComponent implements OnInit {
  customerAddresses: any[] = [];
  cartDetails: any;
  totalAmountWithGST: number = 0;
  deliveryFee: number = 0;
  gstPercentage: number = 0.18;

  currentUserId: number | null = null;
  customerData: any;

  selectedAddress: any;
  showAddressForm: boolean = false;
  newAddress: any = { type: '', fullAddress: '' };

  editingAddress: any = null;
  originalAddress: any = null;

  paymentOptions = [
    { id: 1, type: 'Credit/Debit Card', class: 'bi bi-credit-card', comment: 'Visa, Mastercard, Rupay' },
    { id: 2, type: 'UPI', class: 'bi bi-qr-code', comment: 'Google Pay, PhonePe, Paytm' },
    { id: 3, type: 'Cash on Delivery', class: 'bi bi-truck', comment: 'Pay when you receive your order' }
  ];
  selectedPaymentMethod: number | null = null;

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router,
    private cartService: CartService
  ) { }

  ngOnInit(): void {
    this.currentUserId = this.authService.getUserId();

    if (this.currentUserId) {
      this.fetchCustomerData(this.currentUserId);
      this.fetchCartData(this.currentUserId);
    } else {
      console.error("No user is logged in. Please log in to view checkout.");
    }
  }

  fetchCustomerData(userId: number): void {
    this.orderService.getCustomer(userId).subscribe(
      customers => {
        if (customers && customers.length > 0) {
          this.customerData = customers[0];
          this.customerAddresses = this.customerData.address;
          if (this.customerAddresses.length > 0) {
            this.selectedAddress = this.customerAddresses.find(addr => addr.isDefault) || this.customerAddresses[0];
          }
        }
      },
      error => {
        console.error('Error fetching customer addresses:', error);
      }
    );
  }

  fetchCartData(userId: number): void {
    this.orderService.getCart(userId).subscribe(
      cart => {
        if (cart) {
          this.cartDetails = cart;
          this.calculateFinalTotal();
        }
      },
      error => {
        console.error('Error fetching cart details:', error);
      }
    );
  }

  calculateFinalTotal(): void {
    if (this.cartDetails && this.cartDetails.totalAmount) {
      const subtotal = this.cartDetails.totalAmount;
      const gstAmount = subtotal * this.gstPercentage;
      this.totalAmountWithGST = subtotal + this.deliveryFee;

    }
  }

  selectAddress(address: any): void {
    this.selectedAddress = address;
  }

  editAddress(address: any): void {
    this.editingAddress = { ...address };
    this.originalAddress = address;
    this.showAddressForm = false;
  }

  saveEditedAddress(): void {
    if (this.editingAddress.type && this.editingAddress.fullAddress && this.currentUserId) {
      const index = this.customerAddresses.findIndex(addr => addr === this.originalAddress);
      if (index !== -1) {
        this.customerAddresses[index] = this.editingAddress;
        this.updateAddressesInDb();
      }
      this.cancelEdit();
    }
  }

  cancelEdit(): void {
    this.editingAddress = null;
    this.originalAddress = null;
  }

  saveNewAddress(): void {
    if (this.newAddress.type && this.newAddress.fullAddress && this.currentUserId) {
      this.newAddress.isDefault = false;
      this.customerAddresses.push(this.newAddress);
      this.updateAddressesInDb();
      this.newAddress = { type: '', fullAddress: '' };
      this.showAddressForm = false;
    }
  }

  updateAddressesInDb(): void {
    const updatedCustomer = {
      ...this.customerData,
      address: this.customerAddresses
    };

    this.orderService.updateCustomerAddress(this.customerData.id, updatedCustomer).subscribe(
      response => {
        console.log('Addresses updated successfully:', response);
        this.customerAddresses = response.address;
        this.selectedAddress = this.customerAddresses.find(addr =>
          addr.fullAddress === this.selectedAddress.fullAddress && addr.type === this.selectedAddress.type) || this.customerAddresses[0];
      },
      error => {
        console.error('Error updating addresses:', error);
      }
    );
  }

  onPlaceOrder(): void {
    if (!this.cartDetails || !this.currentUserId || !this.selectedAddress || !this.selectedPaymentMethod) {
      alert('Please ensure you have items in your cart, an address, and a payment method selected.');
      return;
    }

    const newOrder = {
      deliveryAddress: this.selectedAddress.fullAddress,
      orderDate: new Date().toISOString(),
      paymentMethod: this.selectedPaymentMethod,
      status: 'PLACED',
      totalAmount: this.totalAmountWithGST,
      customerId: this.currentUserId,
      restaurantId: this.cartDetails.restaurantId,
      agentId: null,
      items: this.cartDetails.items.map((item: any) => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        unitPrice: item.price
      }))
    };

    this.orderService.placeOrder(newOrder).subscribe(
      response => {
        console.log('Order placed successfully:', response);
        localStorage.setItem('newOrderPlaced', 'true');
        this.cartService.clearCart().subscribe();
        alert('✅ Order placed successfully!');
        this.router.navigate(['/home']);
      },
      error => {
        console.error('Error placing order:', error);
        alert('Failed to place order. Please try again.');
      }
    );
  }
}
