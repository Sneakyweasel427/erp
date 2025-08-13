import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { lastValueFrom } from 'rxjs';

import { AuthService } from 'src/app/core/services';
import { CustomerModel } from 'src/app/modules/customers/models';
import { CustomersService } from 'src/app/modules/customers/services';
import { ConfirmActionComponent } from 'src/app/shared/components/confirm-action/confirm-action.component';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { LeadModel } from '../../models/lead.model';
import { LeadsService } from '../../services/leads.service';
import { LeadMatchSearchComponent } from '../lead-match-search/lead-match-search.component';
import { LeadEditBasicInfoComponent } from './lead-edit-basic-info/lead-edit-basic-info.component';

@Component({
  selector: 'app-lead-details',
  templateUrl: './lead-details.component.html',
  styleUrls: ['./lead-details.component.scss']
})
export class LeadDetailsComponent implements OnInit {

  @Input() readonly: boolean;

  private _lead: LeadModel;
  @Input() set lead(value: LeadModel) {
    this._lead = value;

    if (this.lead?.custno) {
      this.loading = true;
      lastValueFrom(this.customersService.getCustomer(this.lead.custno)).then((res: CustomerModel) => {
        this.matchedCustomer = res;
        this.loading = false;
      });
    }
  }
  get lead(): LeadModel {
    return this._lead;
  }

  @Output() updated: EventEmitter<LeadModel> = new EventEmitter();
  @Output() deleted: EventEmitter<void> = new EventEmitter();

  loading: boolean;
  showMidColumn: boolean;
  matchedCustomer: CustomerModel;

  constructor(private leadsService: LeadsService, private dialog: MatDialog, private customersService: CustomersService,
              private authService: AuthService) { }

  ngOnInit(): void { }

  editBasicInfo() {
    const dialogRef = this.dialog.open(LeadEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {lead: this.lead}
    });

    dialogRef.afterClosed().subscribe((lead?: LeadModel | undefined) => {
      if (lead instanceof LeadModel) {
        this.lead = lead;
        this.updated.emit(lead);
      }
    });
  }

  unmatchLead() {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      height: 'auto',
      data: {
        header: 'Unmatch Customer?',
        content: 'Are you sure you want to remove the matched customer from this lead?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'bg-primary-100'
          },
          {
            text: 'Unmatch',
            color: 'accent',
            handler: () => {
              this.lead.custno = '';
              this.lead.status = 'NOMATCH';
              this.leadsService.update(this.lead).subscribe((lead: LeadModel) => {
                this.lead = lead;
                this.updated.emit(lead);
              });
            }
          }
        ]
      }
    });
  }

  openMatchLeadForm() {
    const dialogRef = this.dialog.open(LeadMatchSearchComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {lead: this.lead}
    });

    dialogRef.afterClosed().subscribe((lead?: LeadModel | undefined) => {
      if (lead instanceof LeadModel) {
        this.lead = lead;
        this.updated.emit(lead);
      }
    });
  }

  openDelete() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Delete Lead',
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this lead.'
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        lastValueFrom(this.leadsService.deleteLead(this.lead._id)).then(() => {
          this.deleted.emit();
        });
      }
    });
  }
}
