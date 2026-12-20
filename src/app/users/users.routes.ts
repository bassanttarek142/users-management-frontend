import { Routes } from '@angular/router';
import { UserDetailsComponent } from './user-details/user-details.component';
import { UserFormComponent } from './user-form/user-form.component';
import { UserListComponent } from './user-list/user-list.component';
import { UsersPageComponent } from './users-page/users-page.component';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    component: UsersPageComponent,
    children: [
      // The same list component serves both tabs; `status` arrives as an input from the route data.
      {
        path: 'active',
        component: UserListComponent,
        data: { status: 'active' },
        title: 'Active users | Users Management',
      },
      {
        path: 'deactivated',
        component: UserListComponent,
        data: { status: 'deactivated' },
        title: 'Deactivated users | Users Management',
      },
      { path: '', redirectTo: 'active', pathMatch: 'full' },
    ],
  },
  { path: 'create', component: UserFormComponent, title: 'Create user | Users Management' },
  { path: ':id/edit', component: UserFormComponent, title: 'Edit user | Users Management' },
  { path: ':id', component: UserDetailsComponent, title: 'User details | Users Management' },
];
