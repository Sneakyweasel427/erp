import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { UserStatusIconComponent } from './user-status-icon/user-status-icon.component';
import { SalesRepStatusIconComponent } from './sales-rep-status-icon/sales-rep-status-icon.component';

@NgModule({
  declarations: [
    UserStatusIconComponent,
    SalesRepStatusIconComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    UserStatusIconComponent,
    SalesRepStatusIconComponent
  ]
})

export class SettingsComponentsModule { }
