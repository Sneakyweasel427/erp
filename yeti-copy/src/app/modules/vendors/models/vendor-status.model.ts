import { BaseModel } from '../../../core/models/base.model';

export class VendorStatusModel extends BaseModel {
    _id: string;
    active: boolean;
    allowed: boolean;
    description: string;
    skipValidation: boolean;
}
