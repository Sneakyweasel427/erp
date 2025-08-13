import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PrintService } from '../../services/print.service';

@Component({
  selector: 'app-page-deferred-download',
  templateUrl: './deferred-download.component.html',
  styleUrls: ['./deferred-download.component.scss']
})
export class DeferredDownloadComponent implements OnInit {

  constructor(private route: ActivatedRoute, private printService: PrintService) { }

  ngOnInit(): void {
    this.printService.downloadFile(`/reports-deferred/${this.route.snapshot.parent.params.id}`);
  }
}
