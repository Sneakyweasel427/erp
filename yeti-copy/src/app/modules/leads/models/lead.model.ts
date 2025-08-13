import { BaseModel } from '../../../core/models/base.model';

export class LeadModel extends BaseModel {
  _id: string;
  addrRdi: string;
  addrValid: string;
  address1: string;
  address2: string;
  audttime: number;
  audtuser: string;
  badgeid: string;
  city: string;
  company: string;
  companytype: string;
  country: string;
  custno: string;
  datestart: number;
  email1: string;
  email2: string;
  events: LeadEvent[];
  firstname: string;
  idgrp: string;
  jobtitle: string;
  lastname: string;
  listno: string;
  notes: string;
  phone: string;
  phoneext: string;
  qualifiers: LeadQualifier[];
  salesrep: string;
  showcode: string;
  state: string;
  status: string;
  visitStatus: string;
  web: string;
  zip: string;
}

export interface LeadEvent {
  id: string;
  audttime: number;
  audtuser: string;
  details: LeadEventDetails;
  type: string;
}

export interface LeadEventDetails {
  badgedata: string;
  identifiers: {
    hair: string | null;
    pants: string | null;
    shirt: string | null;
    shoes: string | null;
  };
  scanlocation: string | null;
  scantime: string;
}

export interface LeadQualifier {
  label: string;
  value: string;
}
