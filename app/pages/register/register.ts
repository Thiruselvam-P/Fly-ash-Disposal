import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DocUploadCardComponent } from '../../components/doc-upload-card/doc-upload-card';
import { SpinnerComponent } from '../../components/spinner/spinner';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, DocUploadCardComponent, SpinnerComponent],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent implements OnInit {
  currentStep = 1;
  totalSteps = 4;
  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  loadingText = 'Validating application credentials...';

  // Master reactive form group
  regForm!: FormGroup;

  // Dropdown list options
  stations = ['MTPS-I', 'MTPS-II', 'NCTPS-I', 'NCTPS-II', 'NCTPS-III', 'TTPS', 'Udangudi'];
  quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
  categories = [
    'Fly Ash – MSE Reserved Quantity',
    'Surplus Fly Ash Quantity',
    'Surplus Bottom Ash Quantity',
    'Pond Ash Quantity',
    'Mound Ash Quantity',
    'Legacy Ash Quantity'
  ];

  // Document list mapping
  requiredDocs = [
    { fieldName: 'gstCert', label: 'GST Registration Certificate', required: true },
    { fieldName: 'panCard', label: 'Company PAN Card', required: true },
    { fieldName: 'udyamReg', label: 'UDYAM / MSME Registration Certificate', required: true },
    { fieldName: 'ctoDoc', label: 'Consent to Operate (CTO) Documents', required: true },
    { fieldName: 'propTax', label: 'Property Tax Payment Details', required: false },
    { fieldName: 'landOwn', label: 'Land Ownership / Lease Agreement Documents', required: true },
    { fieldName: 'gstrReturn', label: 'Latest GSTR-3B / GSTR-1 Returns', required: true },
    { fieldName: 'ebBill', label: 'Latest Industrial EB Electricity Bill', required: true },
    { fieldName: 'gpsProof', label: 'Factory GPS Location Proof with Geotag', required: true },
    { fieldName: 'machDetails', label: 'Details of Installed Plant & Machinery', required: false }
  ];

  constructor(
    private fb: FormBuilder,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit() {
    this.initForm();
  }

  initForm() {
    this.regForm = this.fb.group({
      // Step 1: Applicant Details
      applicantDetails: this.fb.group({
        companyName: ['', [Validators.required, Validators.minLength(3)]],
        applicantName: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        mobile: ['', [Validators.required, Validators.pattern('^[6-9]\\d{9}$')]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', [Validators.required]],
        address: ['', [Validators.required, Validators.minLength(10)]]
      }, { validators: this.passwordMatchValidator }),

      // Step 2: Fly Ash Requirements
      ashDetails: this.fb.group({
        station: ['', [Validators.required]],
        quarter: ['', [Validators.required]],
        category: ['', [Validators.required]],
        quantity: ['', [Validators.required, Validators.min(1), Validators.max(500000)]]
      }),

      // Step 3: Documents Upload Tracker
      documents: this.fb.group({
        gstCert: [null, [Validators.required]],
        panCard: [null, [Validators.required]],
        udyamReg: [null, [Validators.required]],
        ctoDoc: [null, [Validators.required]],
        propTax: [null],
        landOwn: [null, [Validators.required]],
        gstrReturn: [null, [Validators.required]],
        ebBill: [null, [Validators.required]],
        gpsProof: [null, [Validators.required]],
        machDetails: [null]
      }),

      // Step 4: Declaration & Terms
      declaration: this.fb.group({
        accept: [false, [Validators.requiredTrue]]
      })
    });
  }

  // Custom password matching validator
  passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  // Getters for form validation
  get applicantGroup(): FormGroup {
    return this.regForm.get('applicantDetails') as FormGroup;
  }

  get ashGroup(): FormGroup {
    return this.regForm.get('ashDetails') as FormGroup;
  }

  get docGroup(): FormGroup {
    return this.regForm.get('documents') as FormGroup;
  }

  get decGroup(): FormGroup {
    return this.regForm.get('declaration') as FormGroup;
  }

  // Password Visibility Toggles
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  // Form field check utilities
  isFieldInvalid(stepName: string, fieldName: string): boolean {
    const group = this.regForm.get(stepName) as FormGroup;
    const control = group.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Navigation commands
  nextStep() {
    if (this.currentStep === 1) {
      this.applicantGroup.markAllAsTouched();
      if (this.applicantGroup.invalid) {
        this.toastService.showWarning('Please correct the validation errors in Applicant Details before proceeding.', 4000);
        return;
      }
    } else if (this.currentStep === 2) {
      this.ashGroup.markAllAsTouched();
      if (this.ashGroup.invalid) {
        this.toastService.showWarning('Please fill all requirements details before proceeding.', 4000);
        return;
      }
    } else if (this.currentStep === 3) {
      this.docGroup.markAllAsTouched();
      if (this.docGroup.invalid) {
        this.toastService.showWarning('Please upload all mandatory documents to proceed.', 4000);
        return;
      }
    }

    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
      window.scrollTo(0, 0);
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo(0, 0);
    }
  }

  // Document uploaded handler
  onFileUploaded(event: { fieldName: string, file: File | null }) {
    const docControl = this.docGroup.get(event.fieldName);
    if (docControl) {
      docControl.setValue(event.file);
      docControl.markAsTouched();
      docControl.updateValueAndValidity();
    }
  }

  // Final submit handler
  onSubmit() {
    this.decGroup.markAllAsTouched();
    if (this.regForm.invalid) {
      this.toastService.showError('Form contains validation errors. Please review all steps.');
      return;
    }

    this.isLoading = true;
    this.loadingText = 'Submitting encrypted application to Government Portal...';

    // Simulate Server request
    setTimeout(() => {
      this.loadingText = 'Generating Nodal Allocation queue token...';
      
      setTimeout(() => {
        this.isLoading = false;
        
        const referenceId = `TN-ASH-2026-${Math.floor(100000 + Math.random() * 900000)}`;
        this.toastService.showSuccess(`Application submitted successfully! Reference ID: ${referenceId}`, 8000);
        
        // Take user back to the homepage
        this.router.navigate(['/']);
      }, 1500);
    }, 2000);
  }
}
