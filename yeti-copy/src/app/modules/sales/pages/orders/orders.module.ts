import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrdersPageComponent } from './orders.component';
import {RouterModule, Routes} from '@angular/router';
import {SharedModule} from '../../../../shared/shared.module';
import {MaterialModule} from '../../../../shared/material.module';
import { SalesComponentsModule } from '../../components/components.module';


const routes: Routes = [
  {
    path: '',
    component: OrdersPageComponent
  }
];

@NgModule({
  declarations: [OrdersPageComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    SalesComponentsModule
  ]
})
export class OrdersListModule { }
