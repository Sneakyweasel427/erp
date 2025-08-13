import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

export interface ViewAs {
    type: string; // NUMBER | TEXT | BOOLEAN | CURRENCY | DATE | PHONE | EMAIL | TABLE
    decimals?: number; // Default: 0
    currencyCode?: string; // Default: USD
    currencyDisplay?: string; // code | symbol / Defaults to: 'symbol'
    dateFormat?: string; // Default: MM/dd/YYYY
    link?: boolean; // Default: true
}

@Pipe({
    name: 'viewAs'
})
export class ViewAsPipe implements PipeTransform {

    constructor(private decimalPipe: DecimalPipe, private currencyPipe: CurrencyPipe, private datePipe: DatePipe, private sanitizer:DomSanitizer) { }

    transform(value: any, viewAs: ViewAs) {
        if (!viewAs) { return value; }

        if (viewAs.type === 'number') {
            const decimals = viewAs.decimals ? viewAs.decimals : 0;
            return this.decimalPipe.transform(value, '1.0-' + decimals);
        }
        if (viewAs.type === 'text' || viewAs.type === 'string') {
            return value.toString();
        }
        if (viewAs.type === 'boolean' || viewAs.type === 'bool') {
            return value === true ? 'Yes' : 'No';
        }
        if (viewAs.type === 'currency') {
            const currencyCode = viewAs.currencyCode ? viewAs.currencyCode : 'USD';
            const currencyDisplay = viewAs.currencyDisplay ? viewAs.currencyDisplay : 'symbol';
            const decimals = viewAs.decimals ? viewAs.decimals : 0;
            return this.currencyPipe.transform(value, currencyCode, currencyDisplay, '1.0-' + decimals);
        }
        if (viewAs.type === 'date') {
            const dateFormat = viewAs.dateFormat ? viewAs.dateFormat : 'MM/dd/YYYY';
            return this.datePipe.transform(value, dateFormat);
        }
        if (viewAs.type === 'table') {
          //return table html
          let html = '<table class="viewAsTable">';
          value.forEach((row) =>{
            html+= '<tr>';
            row.forEach((cell)=>{
                html+= '<td>'+cell.toString()+'</td>';
            });
            html+= '</tr>';
          });
          html+= '</table>';
          return this.sanitizer.bypassSecurityTrustHtml(html);
        }

        // id no valid format is available return the raw value
        console.error('Invalid formating type used in pipe "viewAs"');
        return value;
    }

}
