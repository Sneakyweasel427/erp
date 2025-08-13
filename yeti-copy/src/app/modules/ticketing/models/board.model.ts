import { BaseModel } from 'src/app/core/models/base.model';

export class BoardModel extends BaseModel {

    _id: string;
    label: string;
    active: boolean;
    color: string;
    audttime: number;
    audtuser: string;
    defaultTopic: string;
    defaultEmail: string;

    defaults() {
        return {};
    }
}