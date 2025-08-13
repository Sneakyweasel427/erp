import { BaseModel } from '../../../core/models/base.model';
import { ParticipantModel } from '.';

export class ProjectModel extends BaseModel {
  _id: string;
  name: string;
  description: ProjectDescription;
  participants: ParticipantModel[];
  audttime: number;
  audtuser: string;
  createdon: number;
}

export interface ProjectDescription {
  installdate: number;
  repservicing: boolean;
  projecttype: ProjectType;
  usage: string;
}

export interface ProjectType {
  type: string;
  description: string;
}
