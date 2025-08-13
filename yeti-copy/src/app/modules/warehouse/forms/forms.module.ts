import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { ShipmentEditBasicInfoFormComponent } from './shipment-edit-basic-info-form/shipment-edit-basic-info-form.component';
import { ShipmentEditBolFormComponent } from './shipment-edit-bol-form/shipment-edit-bol-form.component';
import { ShipmentUpdateToBeInvFormComponent } from './shipment-update-to-be-inv-form/shipment-update-to-be-inv-form.component';
import { ShipmentShipUnitsFormComponent } from './shipment-ship-units-form/shipment-ship-units-form.component';
import { ShipmentShipPalletsFormComponent } from './shipment-ship-pallets-form/shipment-ship-pallets-form.component';



@NgModule({
    declarations: [
        ShipmentEditBasicInfoFormComponent,
        ShipmentEditBolFormComponent,
        ShipmentUpdateToBeInvFormComponent,
        ShipmentShipUnitsFormComponent,
        ShipmentShipPalletsFormComponent
    ],
    exports: [
        ShipmentEditBasicInfoFormComponent,
        ShipmentEditBolFormComponent,
        ShipmentUpdateToBeInvFormComponent,
        ShipmentShipUnitsFormComponent,
        ShipmentShipPalletsFormComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MaterialModule,
        SharedModule
    ]
})
export class WarehouseFormsModule { }
