import { BaseModel } from 'src/app/core/models/base.model';
import { InputConfig } from 'src/app/shared/components/input-dynamic/input-dynamic.component';

export class ReportModel extends BaseModel {
  definition: ReportDefinition;
  _id: string;
}

export interface ReportDefinition {
  canexport: string;
  header: ReportHeaders[];
  lines: ReportDefinitionLines[];
  location: string;
  params: ReportParams[];
  title: string;
  footer: ReportFooters[];
  module: string[];
}

export interface ReportHeaders {
  label: string;
  name: string;
  type: string;
  format: ReportInputFormat;
}

export interface ReportInputFormat {
  as: string;
  currency: string;
  offset: number;
}

export interface ReportDefinitionLines {
  fields: LineFields[];
  label: string;
  name: string;
  type: string;
}

export interface LineFields {
  format: ReportInputFormat;
  label: string;
  name: string;
  type: string;
}

export interface ReportParams {
  type: string;
  name: string;
  input: InputConfig;
}

export interface ReportFooters {
  label: string;
  name: string;
  type: string;
  format: ReportInputFormat;
}
