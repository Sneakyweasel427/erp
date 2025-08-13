import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';

import { ReportModel } from '../../models/report.model';
import { ReportsService } from '../../services/reports.service';

export interface ModalData {
  report: string;
  values?: { [key: string]: any };
}

@Component({
  selector: 'app-report-params',
  templateUrl: './report-params.component.html',
  styleUrls: ['./report-params.component.scss']
})

export class ReportParamsComponent implements OnInit {

  loading = true;
  report: ReportModel;
  paramsForm: UntypedFormGroup;

  constructor(@Inject(MAT_DIALOG_DATA) public modalData: ModalData, private dialogRef: MatDialogRef<ReportParamsComponent>, private fb: UntypedFormBuilder,
              private reportsService: ReportsService) { }

  ngOnInit() {
    this.paramsForm = this.fb.group({});

    this.reportsService.getReport(this.modalData.report).toPromise().then(report => {
      this.report = report;
      if (this.modalData.values) { this.report = this.setParamsValue(this.report, this.modalData.values); }
    }).finally(() => this.loading = false);
  }

  cancel() {
    this.dialogRef.close();
  }

  submit() {
    this.paramsForm.markAllAsTouched();
    if (this.paramsForm.invalid) { return; }

    this.dialogRef.close(this.paramsForm.value);
  }

  setParamsValue(report: ReportModel, values: { [key: string]: any }) {
    report.definition.params.forEach(param => {
      if (values[param.input.name] !== undefined) {
        param.input.default = values[param.input.name];
      }
    });

    return report;
  }

  mapToInputs(params: ReportModel['definition']['params']) {
    return params.map(param => param.input);
  }
}
