import { BaseModel } from 'src/app/core/models/base.model';

export class ActivityModel extends BaseModel {
  _id: string;
  type: string;
  topic: string;
  subject: string;
  body: string;
  from: string;
  to: string[];
  cc: string[];
  privacy: string;
  documents: ActivityDocument[];
  references: string[];
  totaldocuments: number;
  ticketId: string;
  audttime: number;
  audtuser: string;
  seen: boolean;
  markAsSpam: boolean;
  createdat: number;
  emailLog: EmailLog;
  spam: Spam;
  owner: string;
}

export interface ActivityDocument {
  id: string;
  name: string;
}

export interface EmailLog {
  emailId: string;
  eventsByRecipient: {
    delivered: string[];
    open: string[];
    click: string[];
  };
  status: string;
  reason: string;
}

export interface Spam {
  score: string;
  report: string;
}
