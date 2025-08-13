import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MaterialModule } from 'src/app/shared/material.module';
import { TimelineComponent } from './timeline.component';
import { SalesComponentsModule } from 'src/app/modules/sales/components/components.module';
import { CustomerComponentsModule } from 'src/app/modules/customers/components/components.module';
import { LeadComponentsModule } from 'src/app/modules/leads/components/components.module';
import {SharedModule} from '../../../shared/shared.module';

@NgModule({
  declarations: [
    TimelineComponent
  ],
    imports: [
        CommonModule,
        MaterialModule,
        // modules needed to use components on full document view
        CustomerComponentsModule,
        SalesComponentsModule,
        LeadComponentsModule,
        SharedModule
    ],
  exports: [
    TimelineComponent
  ]
})
export class TimelineModule { }
