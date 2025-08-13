import { BaseModel } from 'src/app/core/models/base.model';

export class UserModel extends BaseModel {
    _id: string;
    name: string;
    phone: string;
    repcode: string;
    subrepcode: string;
    appData: { [key: string]: any };
    sessions: UserSession[];
    status: string;
    type: string;
    roles: string[];
    applications: { id: string }[];
    credentials: { email: string };
    ticketing: UserTicketing;
}

export interface UserSession {
  createdAt: number;
  ipAddress: string;
  userAgent: string;
}

export interface UserTicketing {
  alias: string[];
  boards: string[];
  signature: string;
}
