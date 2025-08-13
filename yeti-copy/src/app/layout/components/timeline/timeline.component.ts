import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { lastValueFrom } from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { LogModel } from 'src/app/core/models/log.model';
import { ApiService } from 'src/app/core/services';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { LayoutService } from '../../layout.service';

export enum RESOURCE_TYPE {
  CUSTOMER = 'customer',
  ORDER = 'order',
  PROJECT = 'project',
  LEAD = 'lead'
}

@Component({
  selector: 'app-timeline',
  templateUrl: './timeline.component.html',
  styleUrls: ['./timeline.component.scss']
})
export class TimelineComponent implements OnInit {

  @Input() resource: RESOURCE_TYPE;
  @Input() id: string;

  loadingLogs: boolean;
  loadingDocument: boolean;
  logs: LogModel[] = [];
  document: any;
  collectionHandler: CollectionHandler<LogModel>;

  @ViewChild('templateDialogFullView') templateDialogFullView: TemplateRef<any>;

  resourceType = RESOURCE_TYPE;

  constructor(private layoutService: LayoutService, private apiService: ApiService, private dialog: MatDialog, private datePipe: DatePipe) { }

  ngOnInit(): void {
    const apiUrl = this.getApiUrl(this.resource, this.id);

    this.collectionHandler = new CollectionHandler(this.apiService, apiUrl, LogModel);
    this.collectionHandler.onRequest.subscribe(() => {
      this.loadingLogs = true;
    });
    this.collectionHandler.onResponse.subscribe(() => {
      this.logs = this.logs.concat(this.collectionHandler.getResults());
      this.loadingLogs = false;
    });
    this.collectionHandler.request().catch(() => {
      this.loadingLogs = false;
    });
  }

  loadMore() {
    this.collectionHandler.nextPage();
  }

  close() {
    this.layoutService.closeTimelinePanel();
  }

  showDocumentVersion(log: LogModel) {
    this.loadingDocument = true;
    const apiUrl = this.getApiUrl(this.resource, this.id, log._id);

    const dialog = this.dialog.open(DialogComponent, {
      data: {
        header: this.resource.charAt(0).toUpperCase() + this.resource.slice(1) + ' Timelog',
        subHeader: this.datePipe.transform(log.createdAt * 1000, 'MM/dd/yyyy H:mm').toString(),
        content: this.templateDialogFullView
      },
      panelClass: ['dialog-size-large', 'full-width-content']
    });
    lastValueFrom(dialog.afterClosed()).then(() => this.document = null);

    lastValueFrom(this.apiService.get(apiUrl)).then((response) => {
      this.document = response.data;
      this.loadingDocument = false;
    });
  }

  private getApiUrl(resource: RESOURCE_TYPE, resourceId: string, logId?: string) {
    if (resource === RESOURCE_TYPE.CUSTOMER) { return `customers\\${resourceId}\\logs` + (logId ? `\\${logId}` : ''); }
    if (resource === RESOURCE_TYPE.ORDER) { return `orders\\${resourceId}\\logs` + (logId ? `\\${logId}` : ''); }
    if (resource === RESOURCE_TYPE.LEAD) { return `leads\\${resourceId}\\logs` + (logId ? `\\${logId}` : ''); }
    if (resource === RESOURCE_TYPE.PROJECT) { return `projects\\${resourceId}\\logs` + (logId ? `\\${logId}` : ''); }
  }

}
