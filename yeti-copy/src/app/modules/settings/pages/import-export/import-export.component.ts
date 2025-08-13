import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { lastValueFrom } from 'rxjs';

import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { ImportComponent } from './import/import.component';
import { ItemsService } from '../../../inventory/services';

@Component({
  selector: 'app-import-export',
  templateUrl: './import-export.component.html'
})
export class ImportExportComponent implements OnInit {

  pageReady: boolean;
  fileImportsTypes: any[];
  constructor(private layoutService: LayoutService, public authService: AuthService, private dialog: MatDialog,
              private itemsService: ItemsService) { }

  ngOnInit(): void {
    this.layoutService.setPageTitle('Import/Export Data');
    lastValueFrom(this.itemsService.getItemsSettings()).then((res: any) => {
      this.fileImportsTypes = res.fileImportsTypes;
    }).finally(() => this.pageReady = true);
  }

}
