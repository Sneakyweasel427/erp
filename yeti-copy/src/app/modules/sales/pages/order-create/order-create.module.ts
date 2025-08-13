import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { SalesFormsModule } from '../../forms/forms.module';

import { PageOrderCreateComponent } from './order-create.component';
import { SalesComponentsModule } from '../../components/components.module';
import { OrderCreateLoadingSkeletonComponent } from './loading-skeleton/order-create-loading-skeleton.component';
import { OrderFormsService } from '../../forms/order-forms.service';
import { CustomerComponentsModule } from 'src/app/modules/customers/components/components.module';

const routes: Routes = [
  {
    path: '',
    component: PageOrderCreateComponent
  }
];

@NgModule({
  declarations: [
    PageOrderCreateComponent,
    OrderCreateLoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    RouterModule.forChild(routes),
    SalesComponentsModule,
    SalesFormsModule,
    CustomerComponentsModule
  ],
  providers: [
    OrderFormsService
  ]
})
export class OrderCreateModule { }
