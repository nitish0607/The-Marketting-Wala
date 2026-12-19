import { Component, AfterViewInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

declare const bootstrap: any;

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements AfterViewInit {
  protected readonly title = signal('TheMarkettingWalla');

  ngAfterViewInit(): void {
    // Sticky navbar scroll style
    const navbar = document.getElementById('mainNavbar');
    if (navbar) {
      window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 24);
      });
    }

    // Auto-close mobile navbar when clicking a link
    document.querySelectorAll('#navbarNav .nav-link, #navbarNav .btn').forEach((link) => {
      link.addEventListener('click', () => {
        const collapseEl = document.getElementById('navbarNav');
        if (collapseEl && collapseEl.classList.contains('show') && typeof bootstrap !== 'undefined') {
          new bootstrap.Collapse(collapseEl).hide();
        }
      });
    });

    // Safe Count-Up Animation for KPI Numbers
    if ('IntersectionObserver' in window) {
      const countObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const el = entry.target as HTMLElement;
              const targetAttr = el.getAttribute('data-target');
              const target = targetAttr ? parseInt(targetAttr, 10) : NaN;
              const suffix = el.getAttribute('data-suffix') || '';

              if (!isNaN(target)) {
                let current = 0;
                const step = Math.max(1, Math.ceil(target / 35));
                const timer = setInterval(() => {
                  current += step;
                  if (current >= target) {
                    el.textContent = target + suffix;
                    clearInterval(timer);
                  } else {
                    el.textContent = current + suffix;
                  }
                }, 24);
              }
              observer.unobserve(el);
            }
          });
        },
        { threshold: 0.3 }
      );

      document.querySelectorAll('[data-target]').forEach((el) => {
        countObserver.observe(el);
      });
    }

    // Bootstrap Form Validation + Toast Confirmation
    const form = document.getElementById('auditForm') as HTMLFormElement | null;
    const toastEl = document.getElementById('formSuccessToast');
    if (form && toastEl && typeof bootstrap !== 'undefined') {
      const toast = new bootstrap.Toast(toastEl, { delay: 5000 });
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.checkValidity()) {
          toast.show();
          form.reset();
          form.classList.remove('was-validated');
        } else {
          form.classList.add('was-validated');
        }
      });
    }
  }

  // Helper to pre-select a pricing plan in the form
  selectService(serviceName: string): void {
    const selectEl = document.getElementById('serviceNeeded') as HTMLSelectElement | null;
    if (selectEl) {
      selectEl.value = serviceName;
    }
  }
}