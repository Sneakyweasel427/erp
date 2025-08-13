import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { CustomersStatementsComponent } from './statements.component';
import { StatementItemsPreviewComponent } from './items-preview/items-preview.component';
import { ReportsComponentsModule } from '../../../reports/components/components.module';

const routes: Routes = [
  {
    path: '',
    component: CustomersStatementsComponent
  }
];

@NgModule({
  declarations: [CustomersStatementsComponent, StatementItemsPreviewComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ReportsComponentsModule
  ]
})
export class StatementsListModule { }
