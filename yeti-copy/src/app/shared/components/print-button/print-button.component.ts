import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

export interface PrintTemplate {
  description: string;
  options: {
      param: string;
      value: string | number;
  }[];
  template: string;
  documentStatus: string;
  callback?: () => void;
}

@Component({
  selector: 'app-print-button',
  templateUrl: './print-button.component.html',
  styleUrls: ['./print-button.component.scss']
})
export class PrintButtonComponent implements OnInit {

  @Input() printTemplates: PrintTemplate[];
  @Input() resource: string;
  @Input() identifier: string;
  @Input() documentStatus: string;

  constructor(private router: Router) { }

  ngOnInit(): void {
    if (this.documentStatus) {
      this.printTemplates = this.printTemplates.filter((template) => !template.documentStatus || (template.documentStatus && template.documentStatus.includes(this.documentStatus)));
    }
  }

  print(template: PrintTemplate) {
    if (template.callback) {
      template.callback();
    } else {
      this.goToPrintPreview(template.template, template.options);
    }
  }

  private goToPrintPreview(template?: string, params?: any[]) {
    const _queryParams = params ? params.reduce((acc, cur) => ({ ...acc, [cur.param]: cur.value }), {}) : {};
    const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: this.resource, identifier: this.identifier, template: template && template.length ? template : null, ..._queryParams }});

    window.open(url.toString(), '_blank');
  }

}
