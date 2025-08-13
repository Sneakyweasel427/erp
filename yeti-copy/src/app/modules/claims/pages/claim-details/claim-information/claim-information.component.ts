import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';

import { ClaimDetailsService } from '../claim-details.service';
import { ClaimModel } from '../../../models/claim.model';
import { AuthService } from 'src/app/core/services';
import { CountriesService } from 'src/app/shared/services';
import { ClaimEditBasicInfoComponent } from './claim-edit-basic-info/claim-edit-basic-info.component';
import { ClaimEditItemsComponent } from './claim-edit-items/claim-edit-items.component';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { ClaimsService } from '../../../services/claim.service';
import { ClaimCloseComponent } from './claim-close/claim-close.component';

@Component({
  selector: 'app-claim-information',
  templateUrl: './claim-information.component.html',
  styleUrls: ['./claim-information.component.scss']
})
export class ClaimInformationComponent implements OnInit, OnDestroy {

  loading: boolean;
  claim: ClaimModel;
  claimDetailsSubscription: Subscription;
  printTemplates: any[];

  constructor(private router: Router, public authService: AuthService, public countriesService: CountriesService, private pageService: ClaimDetailsService,
              private dialog: MatDialog, private claimsService: ClaimsService, private snackBar: MatSnackBar) {}

  ngOnInit() {
    this.loading = true;
    this.claimsService.getClaimSettings().toPromise().then((claimSettings: any) => {
      this.printTemplates = claimSettings.printTemplates
    });
    this.claimDetailsSubscription = this.pageService.claimDetails.subscribe((claim: ClaimModel) => {
      if (claim) {
        this.claim = claim;
        this.loading = false;
      }
    });
  }

  ngOnDestroy() {
    this.claimDetailsSubscription.unsubscribe();
  }

  claimChanged(claim: ClaimModel) {
    this.pageService.claimDetails.next(claim);
  }

  _hasEdit(claim: ClaimModel) {
    return claim.status !== 'CLOSED';
  }

  openClaimEditModal() {
    const dialogRef = this.dialog.open(ClaimEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { claim: this.claim }
    });

    dialogRef.afterClosed().subscribe((claim?: ClaimModel | undefined) => {
      if (claim) {
        this.claim = claim;
        this.pageService.claimDetails.next(claim);
      }
    });
  }

  openClaimEditItems() {
    const dialogRef = this.dialog.open(ClaimEditItemsComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { claim: this.claim }
    });

    dialogRef.afterClosed().subscribe((claim?: ClaimModel | undefined) => {
      if (claim) {
        this.claim = claim;
        this.pageService.claimDetails.next(claim);
      }
    });
  }

  closeClaim() {
    const dialogRef = this.dialog.open(ClaimCloseComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { claim: this.claim }
    });

    dialogRef.afterClosed().subscribe((claim?: ClaimModel | undefined) => {
      if (claim) {
        this.claim = claim;
        this.pageService.claimDetails.next(claim);
      }
    });
  }

  reopenClaim() {
    const reopenHandler = () => {
      this.loading = true;
      this.claimsService.reopen(this.claim._id).toPromise().then((responseClaim) => {
        this.pageService.claimDetails.next(responseClaim);
      }).catch(e => {
        this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
      }).finally(() => this.loading = false);
    };

    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Reopen claim',
        content: 'Are you sure you want to reopen this claim ?',
        buttons: [
          { text: 'Cancel', role: 'cancel', cssClass: 'bg-primary-100' },
          { text: 'Update', color: 'accent', handler: reopenHandler.bind(this)}
        ]
      }
    });
  }
}
