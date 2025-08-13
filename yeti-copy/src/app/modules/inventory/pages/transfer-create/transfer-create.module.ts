import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { PageTransferCreateComponent } from './transfer-create.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { InventoryFormsModule } from '../../forms/forms.module';
import { InventoryComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: PageTransferCreateComponent
  }
];

@NgModule({
  declarations: [
    PageTransferCreateComponent,
    LoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    RouterModule.forChild(routes),
    InventoryFormsModule,
    InventoryComponentsModule
  ]
})
export class TransferCreateModule { }
