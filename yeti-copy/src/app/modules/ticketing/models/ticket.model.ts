import { BaseModel } from 'src/app/core/models/base.model';

export class TicketModel extends BaseModel {

    _id: string;
    board: string[];
    subject: string;
    createdat: number;
    createdby: string;
    assignedto: AssignedUser[];
    references: Reference[];
    duedate: number;
    stack: string;
    index: number;
    priority: string;
    archived: boolean;
    audttime: number;
    audtuser: string;
    seen: boolean;
    tags: string[];
    custname: string;
    latestActivity: number;

    defaults() {
        return {};
    }
}

export interface AssignedUser {
    userid: string;
    username: string;
}

export interface Reference {
    id: string;
    type: string;
    linkedDocument?: Reference;
}
