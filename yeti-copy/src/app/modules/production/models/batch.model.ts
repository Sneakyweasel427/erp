import { BaseModel } from 'src/app/core/models/base.model';

export class BatchModel extends BaseModel {
    _id: string;
    purchaseorders: any[];
}

export class BatchItemModel extends BaseModel {
    _id: string;
}



