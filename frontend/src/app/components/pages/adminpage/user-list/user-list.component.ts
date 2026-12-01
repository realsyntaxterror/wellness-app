import {Component, inject, OnInit, signal} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {AdminService} from "../../../../services/admin.service";
import {UserModel} from "./user-model/user-model";

type UserSortKey = 'firstName' | 'lastName' | 'email' | 'userType' | 'phoneNumber';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-user-list',
  styleUrl: './user-list.component.scss',
  templateUrl: './user-list.component.html',
})
export class UserListComponent implements OnInit {

  protected adminService = inject(AdminService);

  protected userList = signal<UserModel[]>([]);
  protected userTypes = signal<string[]>([]);
  protected selectedUserType: string | 'ALL' = 'ALL';
  protected readonly disabledClientEmails = new Set<string>();
  protected sortColumn: UserSortKey = 'firstName';
  protected sortDirection: 'asc' | 'desc' = 'asc';

  ngOnInit() {
    this.getUserTypes();
    this.getUsers();
  }

  protected getUserTypes() {
    this.adminService.getUserTypes().subscribe({
      next: data => {
        this.userTypes.set(data);
      },
      error: error => console.error('Failed to load user types:', error),
    });
  }

  protected getUsers() {
    this.adminService.getUserList().subscribe({
      next: data => {
        this.userList.set(data);
      },
      error: error => console.error('Failed to load users:', error),
      });
  }

  protected get filteredUsers(): UserModel[] {
    const users = this.userList().filter(
      (user) => this.selectedUserType === 'ALL' || user.userType === this.selectedUserType,
    );

    return [...users].sort((left, right) => {
      const leftValue = String(left[this.sortColumn] ?? '');
      const rightValue = String(right[this.sortColumn] ?? '');

      const comparison = leftValue.localeCompare(
        rightValue,
        'hu',
        { sensitivity: 'base', numeric: true },
      );

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  protected sortBy(column: UserSortKey): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
      return;
    }

    this.sortColumn = column;
    this.sortDirection = 'asc';
  }

  protected isDisabled(user: UserModel): boolean {
    return user.userType === 'CLIENT' && this.disabledClientEmails.has(user.email);
  }

  protected toggleClientDisabled(user: UserModel): void {
    if (user.userType !== 'CLIENT') {
      return;
    }

    if (this.isDisabled(user)) {
      this.disabledClientEmails.delete(user.email);
    } else {
      this.disabledClientEmails.add(user.email);
    }
  }
}
