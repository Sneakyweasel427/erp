import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';

import { CustomersListComponent } from './customers.component';
import { CustomerComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: CustomersListComponent
  }
];

@NgModule({
  declarations: [
    CustomersListComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    CustomerComponentsModule
  ]
})
export class CustomersListModule { }
