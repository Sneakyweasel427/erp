import { BaseModel } from '../../../core/models/base.model';

export class SelfServiceModel extends BaseModel {
  _id: string;
  type: string;
  code: string;
  valid: boolean;
  formValues: { [key: string]: any };
  submittedValues: { [key: string]: any };
  // for type === 'return'
  returnno?: string;
  // for type === 'payment'
  orderno?: string;
  ordertotal?: number;
}
