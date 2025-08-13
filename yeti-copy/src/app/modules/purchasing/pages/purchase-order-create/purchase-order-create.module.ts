import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { POCreateLoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { PurchaseOrderCreateComponent } from './purchase-order-create.component';
import { PurchasingFormsModule } from '../../forms/forms.module';
import { PurchasingComponentsModule } from '../../components/components.module';
import { VendorComponentsModule } from 'src/app/modules/vendors/components/components.module';

const routes: Routes = [
    {
        path: '',
        component: PurchaseOrderCreateComponent
    }
];

@NgModule({
    declarations: [
        POCreateLoadingSkeletonComponent,
        PurchaseOrderCreateComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild(routes),
        MaterialModule,
        SharedModule,
        PurchasingFormsModule,
        PurchasingComponentsModule,
        VendorComponentsModule
    ],
    providers: []
})
export class PurchaseOrderCreateModule { }
