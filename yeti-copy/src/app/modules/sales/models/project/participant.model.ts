import { BaseModel } from '../../../../core/models/base.model';
import { CustomerSaleReps } from '../../../customers/models/customer.model';

export class ParticipantModel extends BaseModel {
  type: string;
  custno: string;
  custname: string;
  salereps: CustomerSaleReps;
  contact: {
    name: string;
    email: string;
    phone: string;
  };
}
