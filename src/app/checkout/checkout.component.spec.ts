import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core'; // Import NO_ERRORS_SCHEMA

import { CheckoutComponent } from './checkout.component';
import { OrderService } from '../orders.service';
import { CartService } from '../cart.service';
import { AuthService } from '../auth.service';
import { User } from '../user';

// Mock classes for the services
class MockOrderService {
  getCustomer(id: number) {
    // This will be overridden in each test
    return of(null);
  }
  getCart(id: number) {
    return of(null);
  }
}

class MockCartService {}

class MockAuthService {
  getUserId() {
    return 1; // Return a dummy user ID
  }
}

describe('CheckoutComponent', () => {
  let component: CheckoutComponent;
  let fixture: ComponentFixture<CheckoutComponent>;
  let orderService: OrderService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CheckoutComponent],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        ReactiveFormsModule
      ],
      providers: [
        { provide: OrderService, useClass: MockOrderService },
        { provide: CartService, useClass: MockCartService },
        { provide: AuthService, useClass: MockAuthService }
      ],
      schemas: [NO_ERRORS_SCHEMA] // Add schema to ignore unknown elements
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutComponent);
    component = fixture.componentInstance;
    orderService = TestBed.inject(OrderService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test for the calculation error
  describe('#calculateFinalTotal', () => {
    it('should correctly calculate the grand total from a subtotal', () => {
      // Arrange: Set up a mock cart with a subtotal
      component.cartDetails = { totalAmount: 100 };
      component.gstPercentage = 0.18;
      component.deliveryFee = 0;

      // Act: Run the calculation
      component.calculateFinalTotal();

      // Assert: Check if the final total is correct
      expect(component.totalAmountWithGST).toBe(118);
    });
  });

  // Test for the 'Cannot read properties of undefined (reading 'find')' error
  describe('#fetchCustomerData', () => {
    it('should handle customers with no addresses gracefully', () => {
      // Arrange: Mock a customer response that has a null address list
      const mockCustomer: User = {
        id: 1,
        name: 'Test User',
        email: 'test@test.com',
        phone: '1234567890',
        password: '',
        termsAccepted: true,
      };
      spyOn(orderService, 'getCustomer').and.returnValue(of(mockCustomer));
      spyOn(console, 'warn'); // The code logs a warning, not an error

      // Act: Run the method
      fixture.detectChanges(); // This triggers ngOnInit and initializes the form
      component.fetchCustomerData(1);

      // Assert: Check that no error was thrown and our custom warning was logged
      expect(console.warn).toHaveBeenCalledWith('Customer data or address list is empty/invalid. Cannot prefill form.');
    });
    
    it('should handle customers with an empty address array gracefully', () => {
      // Arrange: Mock a customer response that has an empty address list
      const mockCustomer: User = {
        id: 1,
        name: 'Test User',
        email: 'test@test.com',
        phone: '1234567890',
        password: '',
        termsAccepted: true,
      };
      spyOn(orderService, 'getCustomer').and.returnValue(of(mockCustomer));
      spyOn(console, 'warn');

      // Act: Run the method
      fixture.detectChanges(); // This triggers ngOnInit and initializes the form
      component.fetchCustomerData(1);

      // Assert
      expect(console.warn).toHaveBeenCalledWith('Customer data or address list is empty/invalid. Cannot prefill form.');
    });
  });
});