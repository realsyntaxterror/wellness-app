import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

type UserType = 'CLIENT' | 'SERVICER' | 'ADMIN';

type UserRow = {
  userType: UserType;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
};

type UserSortKey = keyof UserRow;

const USERS: UserRow[] = [
  {
    userType: 'CLIENT',
    firstName: 'Anna',
    lastName: 'Kovács',
    email: 'anna.kovacs@example.com',
    phoneNumber: '+36 30 123 4567',
  },
  {
    userType: 'SERVICER',
    firstName: 'Péter',
    lastName: 'Nagy',
    email: 'peter.nagy@example.com',
    phoneNumber: '+36 20 234 5678',
  },
  {
    userType: 'ADMIN',
    firstName: 'Eszter',
    lastName: 'Tóth',
    email: 'eszter.toth@example.com',
    phoneNumber: '+36 70 345 6789',
  },
];

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-user-list',
  styleUrl: './user-list.component.scss',
  templateUrl: './user-list.component.html',
})
export class UserListComponent {
  protected readonly userTypes: UserType[] = ['CLIENT', 'SERVICER', 'ADMIN'];
  protected readonly disabledClientEmails = new Set<string>();
  protected selectedUserType: UserType | 'ALL' = 'ALL';
  protected sortColumn: UserSortKey = 'firstName';
  protected sortDirection: 'asc' | 'desc' = 'asc';

  protected get filteredUsers(): UserRow[] {
    const users = USERS.filter(
      (user) => this.selectedUserType === 'ALL' || user.userType === this.selectedUserType,
    );

    return users.sort((left, right) => {
      const comparison = left[this.sortColumn].localeCompare(
        right[this.sortColumn],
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

  protected isDisabled(user: UserRow): boolean {
    return user.userType === 'CLIENT' && this.disabledClientEmails.has(user.email);
  }

  protected toggleClientDisabled(user: UserRow): void {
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
