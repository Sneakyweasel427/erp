import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSelectChange } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, tap } from 'rxjs';
import { PrintService } from 'src/app/modules/print/services/print.service';

import { AuthService } from '../../../../core/services';
import { CountriesService } from '../../../../shared/services';
import { BatchModel } from '../../models/batch.model';
import { BatchesService } from '../../services/batches.service';


@Component({
  selector: 'app-production-batch-details',
  templateUrl: './production-batch-details.component.html',
  styleUrls: ['./production-batch-details.component.scss']
})
export class ProductionBatchDetailsComponent implements OnInit {

  private _productionBatch: BatchModel;
  @Input() set productionBatch(value: BatchModel | undefined | null) {
    this._productionBatch = value;
    value?.purchaseorders?.forEach((item: any) => {
      item.items.forEach(elem => {
        this.batchItems.push({
          ponumber: item.ponumber,
          orderno: item.orderno,
          custname: item.custname,
          custno: item.custno,
          comments: item.comments,
          instructions: item.instructions,
          item: elem
        });
      });
  });
    this.loading = !value;
  }
  get productionBatch(): BatchModel {
    return this._productionBatch;
  }

  @Output() updated: EventEmitter<BatchModel> = new EventEmitter();

  loading: boolean;
  showMidColumn: boolean;
  printTemplates: any[];
  batchItems:any = [];
  statuses: any[];

  constructor(private batchService: BatchesService, public countriesService: CountriesService, public authService: AuthService,
              private dialog: MatDialog,  private snackBar: MatSnackBar, private printService: PrintService) { }

  ngOnInit() {
    this.loading = true;
    this.fetchDependencies().toPromise().then(() => {
      this.loading = false;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [];

    listOfDependencies.push(this.batchService.getSettings().pipe(tap((settings: any) => this.printTemplates = settings.printTemplates)));
    listOfDependencies.push(this.batchService.getStatuses().pipe(tap((statuses: any) => this.statuses = statuses)));

    return forkJoin(listOfDependencies);
  }

  statusChanged(event: MatSelectChange) {
    this.loading = true;
    this.batchService.updateBatchStatus(this.productionBatch._id, event.value).toPromise().then((batch: BatchModel) => {
      this._productionBatch = batch;
      this.updated.emit(this.productionBatch);
      this.loading = false;
    }).catch((res:any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000, panelClass: ['bg-danger', 'text-white'] })).finally(()=> this.loading = false);
  }

  exportBatch(){
    const url = this.printService.getExportUrl('production-batch', this.productionBatch._id, {});
    this.printService.downloadFile(url.toString());
  }
}
