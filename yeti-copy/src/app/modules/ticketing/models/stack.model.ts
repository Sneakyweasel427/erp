import { BaseModel } from 'src/app/core/models/base.model';

export class StackModel extends BaseModel {

    _id: string;
    label: string;
    type: string;
    active: boolean;
    order: number;
    rules: any[];
    audttime: number;
    audtuser: string;

    defaults() {
        return {};
    }
}