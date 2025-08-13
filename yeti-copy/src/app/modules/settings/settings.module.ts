import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  {
    path: 'users',
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'list'
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/users/users.module').then(m => m.UsersModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/user-create/user-create.module').then(m => m.UserCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/user-details/user-details.module').then(m => m.UserDetailsModule)
      }
    ]
  },
  {
    path: 'sales-reps',
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'list'
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/sales-reps/sales-reps.module').then(m => m.SalesRepsModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/sales-rep-create/sales-rep-create.module').then(m => m.SalesRepCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/sales-rep-details/sales-rep-details.module').then(m => m.SalesRepDetailsModule)
      }
    ]
  },
  {
    path: 'sales-territories',
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'list'
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/sales-territories/sales-territories.module').then(m => m.SalesTerritoriesModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/sales-territory-create/sales-territory-create.module').then(m => m.SalesTerritoryCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/sales-territory-details/sales-territory-details.module').then(m => m.SalesTerritoryDetailsModule)
      }
    ]
  },
  {
    path: 'import-export',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/import-export/import-export.module').then(m => m.ImportExportModule)
      }
    ]
  }
];

@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class SettingsModule { }
