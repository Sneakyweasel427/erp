import { BaseModel } from '../../../core/models/base.model';

export class ExemptionCertificateModel extends BaseModel {
  _id: string;
  audit: {
    created: AuditDetails;
    updated: AuditDetails;
  };
  audttime: number;
  audtuser: string;
  custno: string;
  custname: string;
  documents: {
    id: string;
    name: string;
  }[];
  doesNotExpire: boolean;
  reasoncode: string;
  reasondesc: string;
  totaldocuments: number;
  validfor: {
    certno: string;
    state: string;
    acceptedby: string[]
  }[];
  validfrom: number;
  validto: number;
  status: string;
  verifiedby: string;
  verifiedon: number;
}

export interface AuditDetails {
  by: {
    id: string;
    user: string;
  };
  date: {
    absolute: string;
    datetime: string;
    timestamp: number;
  };
}
