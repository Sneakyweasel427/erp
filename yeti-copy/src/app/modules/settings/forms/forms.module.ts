import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

import { UserBasicInfoFormComponent } from './user-basic-info-form/user-basic-info-form.component';
import { UserRolesFormComponent } from './user-roles-form/user-roles-form.component';
import { UserApplicationsFormComponent } from './user-applications-form/user-applications-form.component';
import { SalesTerritoryBasicInfoFormComponent } from './sales-territory-basic-info-form/sales-territory-basic-info-form.component';
import { SalesRepBasicInfoFormComponent } from './sales-rep-basic-info-form/sales-rep-basic-info-form.component';
import { SalesRepSettingsFormComponent } from './sales-rep-settings-form/sales-rep-settings-form.component';

@NgModule({
  declarations: [
    UserBasicInfoFormComponent,
    UserRolesFormComponent,
    UserApplicationsFormComponent,
    SalesTerritoryBasicInfoFormComponent,
    SalesRepBasicInfoFormComponent,
    SalesRepSettingsFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    UserBasicInfoFormComponent,
    UserRolesFormComponent,
    UserApplicationsFormComponent,
    SalesTerritoryBasicInfoFormComponent,
    SalesRepBasicInfoFormComponent,
    SalesRepSettingsFormComponent
  ]
})
export class SettingsFormsModule { }
