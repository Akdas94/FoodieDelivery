import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../auth.service';
import { CartService } from '../cart.service';
import { OrderService } from '../orders.service';
 
declare var Razorpay: any;
 
@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  standalone: false,
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {
 
  // --- Properties ---
  cartDetails: any;
  customerData: any;
  currentUserId: number | null = null;
 
  // Properties for the order summary calculation
  totalAmountWithGST: number = 0;
  deliveryFee: number = 0; // As requested, this is kept at 0
  gstPercentage: number = 0.05; // 18% GST
 
  // The form group for the billing and delivery address
  billingAddressForm!: FormGroup;
 
  // Razorpay Configuration (TEST KEY) - Use the key from application.properties
  readonly razorpayKeyId: string = 'rzp_test_Ra3nmIP3wYElZa';
 
  // --- Constructor ---
  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router,
    private cartService: CartService,
    private fb: FormBuilder
  ) {}
 
  // --- Lifecycle Hooks ---
  // ngOnInit is a lifecycle hook that runs when the component is first initialized.
  ngOnInit(): void {
    // 1. Create the reactive form for the address and add validators
    this.billingAddressForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      address: ['', Validators.required],
      state: ['', Validators.required],
      city: ['', Validators.required],
      zip: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });
 
    // 2. Get the current user's ID
    this.currentUserId = this.authService.getUserId();
 
    // 3. If a user is logged in, fetch their data and cart details
    if (this.currentUserId) {
      this.fetchCustomerData(this.currentUserId);
      this.fetchCartData(this.currentUserId);
    } else {
      console.error("No user is logged in. Please log in to view checkout.");
      this.router.navigate(['/login']);
    }
  }
 
  // --- Data Fetching Methods ---
  //Fetches the logged-in customer's data to pre-fill personal details in the form.
  fetchCustomerData(userId: number): void {
    this.orderService.getCustomer(userId).subscribe({
      next: customer => {
        if (customer) {
          this.customerData = customer;
          this.billingAddressForm.patchValue({
            firstName: customer.name ? customer.name.split(' ')[0] : '',
            lastName: customer.name ? customer.name.split(' ').slice(1).join(' ') : '',
            email: customer.email || '',
            phoneNumber: customer.phone || ''
          });
        } else {
          console.warn('Customer data not found. Cannot prefill form.');
        }
      },
      error: err => {
        console.error('Error fetching customer data:', err);
      }
    });
  }
 
  //Fetches the user's cart to display in the order summary.
  fetchCartData(userId: number): void {
    this.orderService.getCart(userId).subscribe({
      next: cart => {
        if (cart) {
          this.cartDetails = cart;
          this.calculateFinalTotal();
        }
      },
      error: err => {
        console.error('Error fetching cart details:', err);
      }
    });
  }
 
  // --- Calculation and Order Placement ---
  calculateFinalTotal(): void {
    if (this.cartDetails && this.cartDetails.totalAmount) {
      const subtotal = this.cartDetails.totalAmount;
      // Log the subtotal to the console to prove it's the correct value
      console.log(`Calculating total. Subtotal from cart is: ${subtotal}`);
     
      const gstAmount = subtotal * this.gstPercentage;
      this.totalAmountWithGST = subtotal + gstAmount + this.deliveryFee;
    }
  }
 
  finalizeOrder(razorpayResponse: any, razorpayOrderId: string): void {
    // 1. Get the delivery address details from the form.
    const addressData = this.billingAddressForm.value;
 
    // 2. Create the final order object. This object must match the OrderRequest DTO on the backend.
    const finalOrderData = {
      customerId: this.currentUserId,
      totalAmount: this.totalAmountWithGST, // Use the correctly calculated final total.
      deliveryAddress: `${addressData.address}, ${addressData.city}, ${addressData.state} - ${addressData.zip}`,
     
      // Add the real payment details from Razorpay.
      razorpayOrderId: razorpayResponse.razorpay_order_id,
      razorpayPaymentId: razorpayResponse.razorpay_payment_id,
      razorpaySignature: razorpayResponse.razorpay_signature
    };
 
    // 3. Call the orderService to send the order data to the backend.
    this.orderService.finalizeOrder(finalOrderData).subscribe({
      next: (order) => {
        console.log('Order placed successfully:', order);
        // alert('Payment Successful! Thank you for your order.');
       
        // After success, clear the cart and navigate the user to the home page.
        this.cartService.clearCart().subscribe(() => {
          this.router.navigate(['/']);
        });
      },
      error: (err) => {
        console.error('Failed to finalize order:', err);
        alert('There was an error placing your order. Please contact support.');
      }
    });
  }
 
  // This function is called when the user clicks the 'Pay Now' button. It initiates the payment process with Razorpay.
  onPlaceOrder(): void {
    // 1. Check if the address form is filled out correctly.
    if (this.billingAddressForm.invalid) {
      alert('Please fill out all billing and delivery address details correctly.');
      this.billingAddressForm.markAllAsTouched();
      return;
    }
 
    // 2. Prepare the amount for Razorpay (in paise).
    const amountInPaise = Math.round(this.totalAmountWithGST * 100);
 
    // 3. Call the backend to create a Razorpay order.
    this.orderService.initiatePayment(amountInPaise, 'INR').subscribe({
      next: (razorpayOrder) => {
        console.log('Razorpay Order from Backend (before options):', razorpayOrder);
        // 4. Get address details for pre-filling Razorpay form.
        const addressData = this.billingAddressForm.value;
        const finalName = `${addressData.firstName} ${addressData.lastName}`;
       
        // 5. Configure Razorpay options.
        const options = {
          key: this.razorpayKeyId,
          amount: razorpayOrder.amountInPaise,
          currency: razorpayOrder.currency,
          name: 'FoodExpress',
          description: 'Payment for your food order',
          image : 'http://localhost:4200/logo.jpg',
          order_id: razorpayOrder.orderId,
          prefill: {
            name: finalName,
            email: addressData.email,
            contact: addressData.phoneNumber
          },
          notes: {
            address: `${addressData.address}, ${addressData.city}, ${addressData.state} - ${addressData.zip}`
          },
          theme: {
            color: '#f97316'
          },
          handler: (response: any) => {
            console.log('Razorpay Response from Handler:', response);
            // 6. On successful payment, finalize the order with our backend.
            this.finalizeOrder(response, razorpayOrder.razorpayOrderId);
          },
          modal: {
            ondismiss: () => {
              alert('Payment was cancelled by the user. Please try again.');
            }
          }
        };
 
        // 7. Open the Razorpay payment modal.
        const rzp = new Razorpay(options);
        rzp.open();
      },
      error: (err) => {
        console.error('Failed to initiate payment with Razorpay:', err);
        alert('Could not initiate payment. Please try again later.');
      }
    });
  }
}
 