import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router, UrlTree } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

import { ReportParamsComponent } from 'src/app/modules/reports/components/report-params/report-params.component';
import { ReportModel } from 'src/app/modules/reports/models/report.model';
import { ReportsService } from 'src/app/modules/reports/services/reports.service';
import { PrintService } from '../../services/print.service';

@Component({
  selector: 'app-page-print-preview',
  templateUrl: './preview.component.html',
  styleUrls: ['./preview.component.scss']
})
export class PagePreviewComponent implements OnInit {

  resource: string;
  identifier: string;
  template: string;
  title: string;
  params: { [param: string]: string | string[]; };
  report: ReportModel;

  htmlToPrint: string;
  previewError: string;

  previewUrl: UrlTree;
  downloadUrl: UrlTree;
  exportUrl: UrlTree;

  loading: boolean;
  downloading: boolean;
  exporting: boolean;
  printing: boolean;

  constructor(private route: ActivatedRoute, private router: Router, private printService: PrintService, private dialog: MatDialog,
              private reportsService: ReportsService, private matIconRegistry: MatIconRegistry, private domSanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.matIconRegistry.addSvgIcon('exportIcon', this.domSanitizer.bypassSecurityTrustResourceUrl('../assets/img/icons/excel_export.svg'));
    const queryParams = Object.assign({}, this.route.snapshot.queryParams);

    this.resource = this.extractProperty(queryParams, 'resource');
    this.identifier = this.extractProperty(queryParams, 'identifier');
    this.template = this.extractProperty(queryParams, 'template');
    this.title = this.extractProperty(queryParams, 'title');
    this.params = queryParams;
    if (!this.title) { this.title = this.identifier; }

    this.previewUrl = this.printService.getPreviewUrl(this.resource, this.identifier, this.template, this.params);
    this.downloadUrl = this.printService.getDownloadUrl(this.resource, this.identifier, this.template, this.params);
    this.exportUrl = this.printService.getExportUrl(this.resource, this.identifier, this.params);

    if (this.previewUrl) {
      this.loading = true;
      this.printService.getPrintPreview(this.resource, this.identifier, this.template, this.params).toPromise()
        .then(response => this.htmlToPrint = response)
        .catch(e => this.previewError = 'There was an error loading the preview.')
        .finally(() => this.loading = false);
    } else {
      this.previewError = 'No preview available';
    }

    if (this.resource === 'reports') {
      this.reportsService.getReport(this.identifier).toPromise().then(report => this.report = report);
    }
  }

  private extractProperty(obj: object, key: string) {
    if (obj[key] !== undefined) {
      const value = obj[key];
      delete obj[key];
      return value;
    } else {
      return null;
    }
  }

  showPrintSettings() {
    this.printing = true;
    window.print();
    setTimeout(() => this.printing = false);
  }

  startDownload() {
    this.downloading = true;
    this.printService.downloadFile(this.downloadUrl.toString()).finally(() => this.downloading = false);
  }

  startExport() {
    this.exporting = true;
    this.printService.downloadFile(this.exportUrl.toString()).finally(() => this.exporting = false);
  }

  openReportParams() {
    const dialogRef = this.dialog.open(ReportParamsComponent, {
      disableClose: true,
      autoFocus: false,
      data: { report: this.identifier, values: this.params }
    });

    dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.router.navigate([], { relativeTo: this.route, queryParams: data, queryParamsHandling: 'merge' }).then(() => location.reload());
      }
    });
  }
}
