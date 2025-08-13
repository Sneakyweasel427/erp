import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';

import { LeadComponentsModule } from '../../components/components.module';
import { LeadDetailsComponent } from './lead-details.component';
import { LeadInfoComponent } from './lead-info/lead-info.component';
import { DocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { CustomerInfoComponent } from './customer-info/customer-info.component';
import { CustomerComponentsModule } from 'src/app/modules/customers/components/components.module';
import { LeadFormsModule } from '../../forms/forms.module';
import { ActivityComponentsModule } from 'src/app/modules/activities/components/components.module';

const routes: Routes = [
    {
        path: '',
        component: LeadDetailsComponent,
        children: [
            {
              path: '',
              pathMatch: 'full',
              redirectTo: 'info'
            },
            {
              path: 'info',
              component: LeadInfoComponent
            },
            {
              path: 'customer',
              component: CustomerInfoComponent
            },
            {
              path: 'documents-and-activities',
              component: DocumentsAndActivitiesComponent
            }
        ]
    }
];

@NgModule({
    declarations: [
        LeadDetailsComponent,
        LeadInfoComponent,
        CustomerInfoComponent,
        DocumentsAndActivitiesComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        FormsModule,
        ReactiveFormsModule,
        LeadComponentsModule,
        CustomerComponentsModule,
        LeadFormsModule,
        ActivityComponentsModule
    ]
})
export class LeadDetailsModule { }
