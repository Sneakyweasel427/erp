import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { CustomerComponentsModule } from './../../components/components.module';
import { PageCustomerCreateComponent } from './customer-create.component';
import { SalesComponentsModule } from 'src/app/modules/sales/components/components.module';
import { MaterialModule } from './../../../../shared/material.module';
import { SharedModule } from './../../../../shared/shared.module';
import { CustomerContactsFormComponent } from './customer-contacts-form/customer-contacts-form.component';
import { CustomerFormsService } from '../../forms/forms.service';
import { CustomerFormsModule } from '../../forms/forms.module';
import { CustomerCreateLoadingSkeletonComponent } from './loading-skeleton/customer-create-loading-skeleton.component';


const routes: Routes = [
  {
    path: '',
    component: PageCustomerCreateComponent
  }
];

@NgModule({
  declarations: [
    PageCustomerCreateComponent,
    CustomerContactsFormComponent,
    CustomerCreateLoadingSkeletonComponent 
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    SalesComponentsModule,
    MaterialModule,
    SharedModule,
    CustomerComponentsModule,
    CustomerFormsModule
  ],
  providers: [CustomerFormsService]
})
export class CustomerCreateModule { }
