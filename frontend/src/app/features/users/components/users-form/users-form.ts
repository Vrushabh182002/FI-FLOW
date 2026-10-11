import { Component, inject, OnInit, Output, EventEmitter } from '@angular/core';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  imports: [...SHARED_IMPORTS],
  standalone: true,
  selector: 'app-users-form',
  styleUrl: './users-form.css',
  templateUrl: './users-form.html',
})

export class UsersForm {
  @Output() closeTab = new EventEmitter<boolean>();

  private fb = inject(FormBuilder);

  usersForm!: FormGroup;

  ngOnInit(): void {
    this.initiateFormGroup();
  }

  initiateFormGroup(): void {
    this.usersForm = this.fb.group({
      name: ['', Validators.required],
      username: ['', Validators.required],
      role: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  closeForm(): void {
    this.closeTab.emit(false);
  }
}