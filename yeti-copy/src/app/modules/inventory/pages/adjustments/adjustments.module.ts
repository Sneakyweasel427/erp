import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { PageAdjustmentsListComponent } from './adjustments.component';
import {InventoryComponentsModule} from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: PageAdjustmentsListComponent
  }
];

@NgModule({
  declarations: [
    PageAdjustmentsListComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    InventoryComponentsModule
  ]
})
export class AdjustmentsListModule { }
