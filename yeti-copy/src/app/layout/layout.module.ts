import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

import { MaterialModule } from '../shared/material.module';
import { ComponentsModule } from './components/components.module';
import { ErpLayouComponent } from './erp/erp.component';
import { TicketingLayouComponent } from './ticketing/ticketing.component';
import { DemoLayoutComponent } from './demo/demo-layout.component';
import { TimelineModule } from './components/timeline/timeline.module';

@NgModule({
  declarations: [
    ErpLayouComponent,
    TicketingLayouComponent,
    DemoLayoutComponent
  ],
  imports: [
    RouterModule,
    CommonModule,
    MaterialModule,
    ComponentsModule,
    HttpClientModule,
    TimelineModule
  ],
  exports: [
    ErpLayouComponent,
    TicketingLayouComponent,
    DemoLayoutComponent
  ]
})
export class LayoutModule { }
