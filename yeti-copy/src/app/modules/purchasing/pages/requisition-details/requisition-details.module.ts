import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// modules
import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';

// components
import { RequisitionDetailsComponent } from './requisition-details.component';
import { RequisitionInformationComponent } from './requisition-information/requisition-information.component';
import { PurchasingComponentsModule } from '../../components/components.module';


const routes: Routes = [
  {
    path: '',
    component: RequisitionDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: RequisitionInformationComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    RequisitionDetailsComponent,
    RequisitionInformationComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    PurchasingComponentsModule,
  ]
})
export class RequisitionDetailsModule { }
