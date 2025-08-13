import { Component, OnInit, Input, DoCheck, KeyValueDiffers } from '@angular/core';
import { forkJoin } from 'rxjs';

import { TicketModel } from '../../../models/ticket.model';
import { BoardModel } from '../../../models/board.model';
import { BoardsService } from '../../../services/boards.service';
import { AccountService } from 'src/app/modules/account/services/account.service';

@Component({
  selector: 'app-ticketing-card',
  templateUrl: './ticket-card.component.html',
  styleUrls: ['./ticket-card.component.scss']
})
export class TicketCardComponent implements OnInit, DoCheck {

  @Input() ticket: TicketModel;

  boards$: Promise<BoardModel[]>;

  currentTimestamp: number;
  kvDiffer: any;
  seen: boolean;
  sameDay: boolean;
  sameYear: boolean;

  constructor(private boardsService: BoardsService, private differs: KeyValueDiffers, private accountService: AccountService) {
    this.currentTimestamp = new Date().getTime();
    this.kvDiffer = this.differs.find({}).create();
  }

  ngOnInit(): void {
    this.boards$ = this.getBoards(this.ticket.board).toPromise();
    this.seen = this.checkIfSeen();
    this.sameDay = (this.currentTimestamp / 1000 - this.ticket.audttime) < 86400;
    this.sameYear = (this.currentTimestamp / 1000 - this.ticket.audttime) < 31536000;
  }

  ngDoCheck(): void {
    const changes = this.kvDiffer.diff(this.ticket);
    if (changes && this.ticket) {
      changes.forEachChangedItem(propChange => {
        if (propChange.key === 'board') { this.boards$ = this.getBoards(this.ticket.board).toPromise(); }
        if (propChange.key === 'assignedto' || propChange.key === 'seen') { this.seen = this.checkIfSeen(); }
        if (propChange.key === 'audttime') {
          this.sameDay = (this.currentTimestamp / 1000 - this.ticket.audttime) < 86400;
          this.sameYear = (this.currentTimestamp / 1000 - this.ticket.audttime) < 31536000;
        }
      });
    }
  }

  private checkIfSeen() {
    const currentUser = this.accountService.getCurrentAccount();

    if (this.ticket.assignedto.length === 0 || !!this.ticket.assignedto.find(user => user.userid === currentUser._id)) {
      return this.ticket.seen;
    } else {
      return true;
    }
  }

  private getBoards(boards: string[]): Observable<BoardModel[]> {
    const req = [];

    boards.forEach((board) => {
      req.push(this.boardsService.getBoard(board));
    });

    return forkJoin(req) as Observable<BoardModel[]>;
  }
}
