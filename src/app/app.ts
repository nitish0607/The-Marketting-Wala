import { Component, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';

declare const bootstrap: any;

const WHATSAPP_NUMBER = '919999999999'; // Apna number (91 + 10 digits)
const LEAD_WEBHOOK_URL = ''; // Optional: Formspree ya Google Apps Script URL

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements AfterViewInit, OnDestroy {
  protected readonly title = signal('TheMarkettingWalla');

  private readonly isBrowser: boolean;
  private countObserver?: IntersectionObserver;
  private activeIntervals: number[] = [];
  private cleanupFns: Array<() => void> = [];

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    this.initNavbarScroll();
    this.initMobileNavAutoClose();
    this.initKpiCountUp();
    this.initAuditForm();
  }

  ngOnDestroy(): void {
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];

    this.activeIntervals.forEach((id) => window.clearInterval(id));
    this.activeIntervals = [];

    this.countObserver?.disconnect();
  }

  // Helper to pre-select a pricing plan in the form
  selectService(serviceName: string): void {
    if (!this.isBrowser) return;
    const selectEl = document.getElementById('serviceNeeded') as HTMLSelectElement | null;
    if (selectEl) {
      selectEl.value = serviceName;
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  private initNavbarScroll(): void {
    const navbar = document.getElementById('mainNavbar');
    if (!navbar) return;

    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    this.cleanupFns.push(() => window.removeEventListener('scroll', onScroll));
  }

  private initMobileNavAutoClose(): void {
    const links = Array.from(document.querySelectorAll('#navbarNav .nav-link, #navbarNav .btn'));
    links.forEach((link) => {
      const onClick = () => {
        const collapseEl = document.getElementById('navbarNav');
        if (collapseEl && collapseEl.classList.contains('show') && typeof bootstrap?.Collapse !== 'undefined') {
          const instance =
            bootstrap.Collapse.getInstance(collapseEl) ||
            new bootstrap.Collapse(collapseEl, { toggle: false });
          instance.hide();
        }
      };
      link.addEventListener('click', onClick);
      this.cleanupFns.push(() => link.removeEventListener('click', onClick));
    });
  }

  private initKpiCountUp(): void {
    const targets = Array.from(document.querySelectorAll('[data-target]')) as HTMLElement[];
    if (!targets.length) return;

    const animateElement = (el: HTMLElement) => {
      const rawTarget = el.getAttribute('data-target');
      const target = rawTarget ? Number.parseInt(rawTarget, 10) : Number.NaN;
      const suffix = el.getAttribute('data-suffix') || '';

      if (Number.isNaN(target)) return;

      let current = 0;
      const step = Math.max(1, Math.ceil(target / 35));
      const timer = window.setInterval(() => {
        current += step;
        if (current >= target) {
          el.textContent = `${target}${suffix}`;
          window.clearInterval(timer);
        } else {
          el.textContent = `${current}${suffix}`;
        }
      }, 24);

      this.activeIntervals.push(timer);
    };

    if ('IntersectionObserver' in window) {
      this.countObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateElement(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.3 }
      );
      targets.forEach((el) => this.countObserver?.observe(el));
    } else {
      targets.forEach(animateElement);
    }
  }

  private initAuditForm(): void {
    const form = document.getElementById('auditForm') as HTMLFormElement | null;
    if (!form) return;

    const toastEl = document.getElementById('formSuccessToast');
    const toast =
      toastEl && typeof bootstrap?.Toast !== 'undefined'
        ? bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 5000 })
        : null;

    const onSubmit = async (event: Event) => {
      event.preventDefault();
      event.stopPropagation();

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
      }

      const businessName =
        (document.getElementById('businessName') as HTMLInputElement | null)?.value.trim() || '';
      const phoneNumber =
        (document.getElementById('phoneNumber') as HTMLInputElement | null)?.value.trim() || '';
      const cityName =
        (document.getElementById('cityName') as HTMLInputElement | null)?.value.trim() || '';
      const serviceNeeded =
        (document.getElementById('serviceNeeded') as HTMLSelectElement | null)?.value ||
        'Free GBP Audit Only';
      const notes =
        (document.getElementById('notes') as HTMLTextAreaElement | null)?.value.trim() || '-';

      if (LEAD_WEBHOOK_URL) {
        try {
          await fetch(LEAD_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              businessName,
              phoneNumber,
              cityName,
              serviceNeeded,
              notes,
              submittedAt: new Date().toISOString()
            })
          });
        } catch {
          // Webhook error par bhi WhatsApp redirect chalega
        }
      }

      toast?.show();

      const message = [
        'Hi TheMarkettingWalla, I want a Free GBP & Marketing Audit:',
        `Business: ${businessName}`,
        `Phone/WhatsApp: ${phoneNumber}`,
        `City: ${cityName}`,
        `Plan/Service: ${serviceNeeded}`,
        `Notes: ${notes}`
      ].join('\n');

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      form.reset();
      form.classList.remove('was-validated');
    };

    form.addEventListener('submit', onSubmit);
    this.cleanupFns.push(() => form.removeEventListener('submit', onSubmit));
  }

  document.querySelectorAll('*').forEach(el => {
  if (el.getBoundingClientRect().right > document.documentElement.clientWidth) {
    console.log(el, el.getBoundingClientRect().right);
  }
});
}