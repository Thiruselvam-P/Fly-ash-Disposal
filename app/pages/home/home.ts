import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../services/toast.service';

interface StatItem {
  value: string;
  label: string;
  sub: string;
  icon: string;
}

interface FeatureItem {
  title: string;
  desc: string;
  icon: string;
}

interface WorkflowStep {
  step: number;
  title: string;
  desc: string;
  officer: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class HomeComponent implements OnInit {
  // Features Cards list
  features: FeatureItem[] = [
    {
      title: 'Online Registration',
      desc: 'Seamless digital registration for cement plants, brick manufacturers, road contractors, and individual buyers.',
      icon: 'clipboard'
    },
    {
      title: 'Multi-Level Approval',
      desc: 'Structured vetting process from Junior Engineer verification, Executive Committee review, to Chief Engineer allocation approval.',
      icon: 'shield'
    },
    {
      title: 'Automated Allocation',
      desc: 'Smart algorithms dispatch fly ash quantities proportionally based on MSME reservations, industry type, and plant capacity.',
      icon: 'cpu'
    },
    {
      title: 'SMS & Email Alerts',
      desc: 'Real-time automatic notifications broadcast to applicants at every validation milestone, payment demand, and gate-pass generation.',
      icon: 'bell'
    },
    {
      title: 'Secure Document Upload',
      desc: 'Encrypted document vault supporting pan-industry standard uploads including UDYAM, CTO, and machinery layouts with auto-virus scans.',
      icon: 'upload'
    },
    {
      title: 'Real-Time Tracking',
      desc: 'Interactive tracker dashboard allowing applicants to track thermal station storage capacities, waiting queues, and delivery logs.',
      icon: 'map-pin'
    }
  ];

  // Workflow steps
  workflowSteps: WorkflowStep[] = [
    {
      step: 1,
      title: 'User Registration',
      desc: 'Industry details and required documents are uploaded to the secure cloud repository.',
      officer: 'Applicant Submissions'
    },
    {
      step: 2,
      title: 'Committee Verification',
      desc: 'Internal Scrutiny Committee cross-checks GST records, UDYAM certificates, and manufacturing capacities.',
      officer: 'Executive Committee'
    },
    {
      step: 3,
      title: 'Chief Engineer Approval',
      desc: 'Final technical check and executive sign-off ensuring compliance with regional environmental mandates.',
      officer: 'Nodal Chief Engineer'
    },
    {
      step: 4,
      title: 'Quantity Allocation',
      desc: 'Automated allocation orders are dispatched based on priority matrix and station availability.',
      officer: 'Smart Dispatch Engine'
    },
    {
      step: 5,
      title: 'Payment & Transport',
      desc: 'Secure digital payment checkout is triggered, followed by barcode-enabled automated gate-pass dispatch.',
      officer: 'Finance & Logistics Hub'
    }
  ];

  // Statistics counters
  stats: StatItem[] = [
    { value: '1,482 +', label: 'Registered Industries', sub: 'MSME & Heavy Infrastructure', icon: 'users' },
    { value: '9,240 MT', label: 'Allocations Approved', sub: 'Calculated this Quarter', icon: 'check-square' },
    { value: '7 Active', label: 'Thermal Power Stations', sub: 'Across Tamil Nadu State', icon: 'power' },
    { value: '98.6%', label: 'Disposal Completion', sub: 'Zero-Waste Utilization Index', icon: 'activity' }
  ];

  // Application tracker state
  trackQuery = '';
  isTracking = false;
  trackingResult: any = null;

  constructor(public toastService: ToastService) {}

  ngOnInit() {
    this.toastService.showInfo('Welcome to the TNPGCL Fly Ash Disposal & Allocation Portal. Standard staging environments are fully operational.', 6000);
  }

  onTrackInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.trackQuery = input.value;
  }

  submitTracker(event: Event) {
    event.preventDefault();
    if (!this.trackQuery.trim()) {
      this.toastService.showWarning('Please enter a valid Application Reference ID to search.', 4000);
      return;
    }

    this.isTracking = true;
    this.trackingResult = null;

    // Simulate database lookup
    setTimeout(() => {
      this.isTracking = false;
      
      const query = this.trackQuery.toUpperCase().trim();
      if (query.includes('TN-') || query.length > 4) {
        this.trackingResult = {
          appId: query.startsWith('TN-') ? query : `TN-ASH-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          companyName: 'UltraTech Cement Corporation Ltd.',
          station: 'MTPS-I (Mettur Thermal Power Station)',
          category: 'Fly Ash – MSE Reserved Quantity',
          quantity: '1,200 MT',
          status: 'verified_committee',
          currentStep: 3,
          stepName: 'Chief Engineer Allocation Review',
          lastUpdate: '2026-05-27 14:32:00',
          timeline: [
            { title: 'Application Submitted', date: '2026-05-24 10:15', status: 'completed' },
            { title: 'Committee Documents Verified', date: '2026-05-26 16:45', status: 'completed' },
            { title: 'Chief Engineer Final Approval', date: 'In Progress', status: 'active' },
            { title: 'Payment Window Open', date: 'Awaiting Step 3', status: 'pending' }
          ]
        };
        this.toastService.showSuccess('Application found! Displaying allocation lifecycle roadmap.');
      } else {
        this.trackingResult = null;
        this.toastService.showError('Application ID not found in database. Double-check and try again.');
      }
    }, 1200);
  }

  closeTrackerModal() {
    this.trackingResult = null;
    this.trackQuery = '';
  }
}
