import { Directive, ElementRef, HostListener, OnInit } from '@angular/core';

@Directive({
    selector: '[appScrollTo]'
  })
export class ScrollToDirective implements OnInit {

    constructor(private el: ElementRef) {}

    ngOnInit() {
        const scrollId = sessionStorage.getItem('appScrollTo');
        if (scrollId && this.el.nativeElement.id === scrollId) {
            setTimeout(() => {
                this.el.nativeElement.scrollIntoView({ block: 'center' });
            });
        }
    }

    @HostListener('click')
    onClick(): void {
        sessionStorage.setItem('appScrollTo', this.el.nativeElement.id);
    }
}
