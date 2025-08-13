import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvoicesDashboardComponent } from './invoices-dashboard.component';
import {RouterModule, Routes} from '@angular/router';
import {MaterialModule} from '../../../../shared/material.module';
import {SharedModule} from '../../../../shared/shared.module';
import {ReceivablesComponentsModule} from '../../components/components.module';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';

const routes: Routes = [
  {
    path: '',
    component: InvoicesDashboardComponent
  }
];

@NgModule({
  declarations: [InvoicesDashboardComponent, LoadingSkeletonComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    ReceivablesComponentsModule
  ],
  exports: [
    RouterModule
  ]
})
export class InvoicesDashboardModule { }
