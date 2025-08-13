import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { LeadCreateComponent } from './lead-create.component';
import { LeadFormsModule } from '../../forms/forms.module';
import { CustomerComponentsModule } from 'src/app/modules/customers/components/components.module';


const routes: Routes = [
    {
        path: '',
        component: LeadCreateComponent
    }
];

@NgModule({
    declarations: [
        LeadCreateComponent
    ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    LeadFormsModule,
    ReactiveFormsModule,
    CustomerComponentsModule
  ]
})
export class LeadCreateModule { }
