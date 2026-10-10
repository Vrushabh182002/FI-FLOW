import { Routes } from "@angular/router";

export const routes: Routes = [
    
    {
        path:'users-list',
        loadComponent: () => import('./components/users-list/users-list').then((m) => m.UsersList),
    },
    
    {
        path:'users-form',
        loadComponent: () => import('./components/users-form/users-form').then((m) => m.UsersForm),
    },

];