import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { CommercialInvoicesPageComponent } from './commercial-invoices.component';
import { CIItemsPreviewComponent } from './items-preview/items-preview.component';
import { PurchasingComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: CommercialInvoicesPageComponent
  }
];

@NgModule({
  declarations: [
    CommercialInvoicesPageComponent,
    CIItemsPreviewComponent
  ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        PurchasingComponentsModule
    ]
})
export class CommercialInvoicesModule { }
