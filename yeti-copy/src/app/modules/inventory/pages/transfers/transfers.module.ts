import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { PageTransfersListComponent } from './transfers.component';
import { InventoryComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: PageTransfersListComponent
  }
];

@NgModule({
  declarations: [
    PageTransfersListComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    InventoryComponentsModule
  ]
})
export class TransfersListModule { }
