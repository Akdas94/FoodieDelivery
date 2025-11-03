import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MenuItem } from '../restaurant-dashboard/restaurantdb';
import { RestaurantOwnerService } from '../restaurant-owner.service';
import { HttpErrorResponse } from '@angular/common/http';
import { RestaurantService } from '../restaurant/restaurant.service';

@Component({
  selector: 'app-restaurant-dashboard',
  standalone: false,
  templateUrl: './restaurant-dashboard.component.html',
  styleUrls: ['./restaurant-dashboard.component.css'],
})
export class RestaurantDashboardComponent implements OnInit {
  menuItems: MenuItem[] = [];
  restaurantName: string = '';
  editingItem: MenuItem | null = null;
  showAddForm = false;
  itemForm: FormGroup;
  restaurantId!: number;

  constructor(
    private fb: FormBuilder,
    private restaurantOwnerService: RestaurantOwnerService,
   // private restaurantService: RestaurantService
  ) {
    this.itemForm = this.fb.group({
      Itemid: [0],
      name: ['', Validators.required],
      price: [ , [Validators.required, Validators.min(0)]],
      image_url: [''],
    });
  }

  ngOnInit(): void {
    this.restaurantId = Number(localStorage.getItem('restaurantId'));
    this.restaurantName = String(localStorage.getItem('restaurantName'));
    this.loadMenuItems();
  }

  loadMenuItems(): void {
    this.restaurantOwnerService
      .getMenuItemsByRestaurantId(this.restaurantId).subscribe({
        next: (items: MenuItem[]) => (this.menuItems = items),
        error: (err: HttpErrorResponse) =>
          console.error('Error fetching menu items:', err.message),
      });
  }

  edit(item: MenuItem): void {
    this.editingItem = item;
    this.itemForm.patchValue(item);
  }

  saveEdit(): void {
    if (!this.editingItem) return;
    let id = this.editingItem.id;

    const updatedItem = this.itemForm.value as MenuItem;
    this.restaurantOwnerService.updateMenuItem(id, updatedItem).subscribe({
      next: () => {
        const itemWithId = {...updatedItem, id: id,};
        const index = this.menuItems.findIndex((i) => i.id === id);
        if (index !== -1) {
          this.menuItems[index] = itemWithId;
        }

        this.editingItem = null;
        alert(` ✅ Item updated successfully`);
      },
    });
  }

  deleteItem(itemId: number): void {
    this.restaurantOwnerService.deleteMenuItem(itemId).subscribe({
      next: () => {
        this.menuItems = this.menuItems.filter((item) => item.id !== itemId);
        alert(`🗑️ Item ${itemId} deleted successfully`);
      },
      error: (err: HttpErrorResponse) =>
        alert(`❌ Delete failed: ${err.message}`),
    });
  }

  addItem(): void {
    if (this.itemForm.invalid) return;

    const newItem: MenuItem = { ...this.itemForm.value };

    this.restaurantOwnerService
      .createMenuItem(this.restaurantId, newItem)
      .subscribe({
        next: (createdItem: MenuItem) => {
          this.menuItems.push(createdItem);
          this.itemForm.reset();
          this.showAddForm = false;
          alert(`✅ Item "${createdItem.name}" added successfully`);
        },
        error: (err) => {
          alert(`❌ Failed to add item:${err}`);
          console.error(JSON.stringify(err));
        },
      });
  }
}
