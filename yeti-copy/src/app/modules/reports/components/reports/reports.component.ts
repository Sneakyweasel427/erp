import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ReportsService } from '../../services/reports.service';
import { ReportModel } from '../../models/report.model';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { ReportParamsComponent } from '../report-params/report-params.component';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements OnInit {

  @Input() modules: string[];
  @Input() viewMode: 'list' | 'grid' = 'grid';

  loading: boolean;
  reports: ReportModel[];

  private collectionHandler: CollectionHandler<ReportModel>;

  constructor(private router: Router, private reportsService: ReportsService, private dialog: MatDialog, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.loading = true;

    const userViewMode = localStorage.getItem('reportsViewMode') as any;
    if (userViewMode) { this.viewMode = userViewMode; }

    this.collectionHandler = this.reportsService.getCollectionHandler().setLimit(999);
    if (this.modules) { this.collectionHandler.setFilter(`definition.module in ${this.modules.join(',')}`); }
    this.collectionHandler.request().then(() => {
      this.reports = this.collectionHandler.getResults();
      const modules = (this.modules?.length > 0) ? this.modules : this.reports.map(report => report.definition.module).reduce((acc, val) => acc.concat(val), []);
      this.modules = modules.filter((value, index, self) => self.indexOf(value) === index);
    }).catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  changeViewMode(mode: 'list' | 'grid') {
    this.viewMode = mode;
    localStorage.setItem('reportsViewMode', mode);
  }

  run(report: ReportModel) {
    if (report.definition.params.length) {
      const dialogRef = this.dialog.open(ReportParamsComponent, {
        disableClose: true,
        autoFocus: false,
        minWidth: 450,
        maxWidth: 600,
        data: { report: report._id }
      });

      dialogRef.afterClosed().subscribe((data) => {
        if (data) {
          const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'reports', identifier: report._id, ...data } });
          window.open(url.toString(), '_blank');
        }
      });
    } else {
      const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'reports', identifier: report._id } });
      window.open(url.toString(), '_blank');
    }
  }

  filterReportsByModule(reports: ReportModel[], module: string): ReportModel[] {
    return reports.filter(report => report.definition.module.toString().includes(module));
  }
}
