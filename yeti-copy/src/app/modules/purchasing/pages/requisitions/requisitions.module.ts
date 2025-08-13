import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { RequisitionsComponent } from './requisitions.component';
import { PurchasingComponentsModule } from '../../components/components.module';
import { RequisitionItemsPreviewComponent} from './items-preview/items-preview.component';

const routes: Routes = [
  {
    path: '',
    component: RequisitionsComponent
  }
];

@NgModule({
  declarations: [
    RequisitionsComponent,
    RequisitionItemsPreviewComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    PurchasingComponentsModule
  ]
})
export class RequisitionsModule { }
