import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';

import { BoardModel } from '../../models/board.model';
import { TicketModel } from '../../models/ticket.model';
import { BoardsService } from '../../services/boards.service';
import { TicketsService } from '../../services/tickets.service';
import { SKELETHON_COLUMN_TYPE, SkelethonConfig } from '../../../../shared/components/skelethon/skelethon.component';
import { LayoutService } from '../../../../layout/layout.service';
import { TicketCreateComponent } from '../../components/ticket-create/ticket-create.component';

@Component({
  selector: 'app-search-results',
  templateUrl: './search-results.component.html',
  styleUrls: ['./search-results.component.scss']
})
export class SearchResultsComponent implements OnInit {

  pageReady = false;
  indexOpenPanel: number;
  currentTimestamp: number;
  boards: BoardModel[];

  searchResults: any[] = [];
  searchValue: string;
  currentPage = 1;
  totalResults: number;

  pageTitleSkeleton: SkelethonConfig;
  whatsHotSkeleton: SkelethonConfig;
  ticketInfoSkeleton: SkelethonConfig;
  ticketBoardSkeleton: SkelethonConfig;
  ticketAssignedSkeleton: SkelethonConfig;
  ticketDocsSkeleton: SkelethonConfig;
  ticketActivitiesSkeleton: SkelethonConfig;

  constructor(private router: Router, private route: ActivatedRoute, private ticketsService: TicketsService, private layoutService: LayoutService,
              private boardsService: BoardsService, public dialog: MatDialog) {}

  ngOnInit(): void {
    this.prepareSkeletons();

    this.currentTimestamp = new Date().getTime();
    this.searchValue = this.route.snapshot.params.value;

    this.layoutService.setPageDetails({
      pageTitle: 'Search Results',
      createButton: {label: 'Create Ticket', callback: () => this.dialog.open(TicketCreateComponent, { disableClose: true })},
      searchInput: {
        placeholder: 'Search for tickets',
        value: this.searchValue,
        onSubmit: ((value: string) => { if (!!value) {
          this.router.routeReuseStrategy.shouldReuseRoute = () => false;
          this.router.navigate(['ticketing/search', value]);
        }}).bind(this),
        onClear: () => this.router.navigate(['ticketing/board'])
      }
    });

    forkJoin([
      this.ticketsService.searchTickets(this.searchValue, this.currentPage),
      this.boardsService.findBoards()
    ]).toPromise().then(([searchResponse, boards]) => {
      this.boards = boards;
      this.searchResults = searchResponse.data.map((ticket: TicketModel) => this.embedBoardDetails(ticket));
      this.totalResults = searchResponse.total;
    }).finally(() => {
      this.pageReady = true;
    });
  }

  onPanelClosed(index: number) {
    if (index === this.indexOpenPanel) { this.indexOpenPanel = null; }
  }

  isSameDay(timestamp: number) {
    return (new Date().getTime() / 1000 - timestamp) < 86400;
  }

  isSameYear(timestamp: number) {
    return (new Date().getTime() / 1000 - timestamp) < 31536000;
  }

  loadMore() {
    this.ticketsService.searchTickets(this.searchValue, ++this.currentPage).toPromise().then((searchResponse: any) => {
      this.searchResults = this.searchResults.concat(searchResponse.data.map((ticket: TicketModel) => this.embedBoardDetails(ticket)));
    });
  }

  private embedBoardDetails(ticket: any) {
    ticket._boards = ticket.board.map((board) => this.boards.find((el: BoardModel) => el._id === board));

    return ticket;
  }

  prepareSkeletons() {
    this.pageTitleSkeleton = {
      columnClass: '',
      rowClass: 'justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-9 align-self-center' }] }
      ]
    };

    this.whatsHotSkeleton = {
      columnClass: '',
      rowClass: 'justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-36 align-self-center' }] }
      ]
    };

    this.ticketInfoSkeleton = {
      columnClass: '',
      rowClass: 'justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-12 align-self-center mb-1' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-12 align-self-center' }] },
      ]
    };

    this.ticketBoardSkeleton = {
      columnClass: '',
      rowClass: 'justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18 align-self-center' }] }
      ]
    };

    this.ticketAssignedSkeleton = {
      columnClass: '',
      rowClass: 'justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-36 align-self-center' }] }
      ]
    };

    this.ticketDocsSkeleton = {
      columnClass: '',
      rowClass: 'justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-18 align-self-center' }] }
      ]
    };

    this.ticketActivitiesSkeleton = {
      columnClass: '',
      rowClass: 'justify-content-between',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-24 align-self-center' }, { type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-6 align-self-center'}] }
      ]
    };

  }

}
