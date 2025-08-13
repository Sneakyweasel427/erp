import { BaseModel } from 'src/app/core/models/base.model';

export class SalesRepModel extends BaseModel {
    _id: string;
    address: string;
    audtuser: string;
    city: string;
    commplanid: string;
    company: string;
    country: string;
    default: boolean;
    email: string;
    fax: string;
    firstname: string;
    lastname: string;
    phone: string;
    reportscc: any[];
    reportscs: any[];
    sendreports: boolean;
    sendupdates: boolean;
    statdate: number;
    state: string;
    status: string;
    subrep: any[];
    target: number;
    type: string;
    zip: string;
}
