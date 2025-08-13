import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReceiptsListComponent } from './receipts.component';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import {ReceivablesComponentsModule} from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: ReceiptsListComponent
  }
];

@NgModule({
  declarations: [ReceiptsListComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ReceivablesComponentsModule
  ]
})
export class ReceiptsListModule { }
