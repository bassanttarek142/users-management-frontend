import { Routes } from '@angular/router';
import { CreateUserComponent } from './create-user/create-user.component';
import { UserListComponent } from './user-list/user-list.component';
import { UsersPageComponent } from './users-page/users-page.component';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    component: UsersPageComponent,
    children: [
      // The same list component serves both tabs; `status` arrives as an input from the route data.
      { path: 'active', component: UserListComponent, data: { status: 'active' }, title: 'Active users | Qorrect' },
      {
        path: 'deactivated',
        component: UserListComponent,
        data: { status: 'deactivated' },
        title: 'Deactivated users | Qorrect',
      },
      { path: '', redirectTo: 'active', pathMatch: 'full' },
    ],
  },
  { path: 'create', component: CreateUserComponent, title: 'Create user | Qorrect' },
];
