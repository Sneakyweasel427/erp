import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'list',
    loadChildren: () => import('./pages/exemptions/exemptions.module').then(m => m.ExemptionsListModule)
  },
  {
    path: 'create',
    loadChildren: () => import('./pages/exemption-create/exemption-create.module').then(m => m.ExemptionCreateModule)
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [
    RouterModule
  ],
})
export class ExemptionsModule { }
