import { BaseModel } from '../../../core/models/base.model';

export class MiscChargeModel extends BaseModel {
    _id: string;
    audttime: number;
    chargeonce: boolean;
    description: string;
    type: string;
    value: number;
    qty: number;
}
