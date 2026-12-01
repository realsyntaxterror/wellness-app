import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { UserService } from '../../../../services/user.service';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-service-modify',
  styleUrl: './service-modify.component.scss',
  templateUrl: './service-modify.component.html',
})
export class ServiceModifyComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly userService = inject(UserService);

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.maxLength(1000)]],
    price: [1, [Validators.required, Validators.min(1)]],
    minParticipants: [1, [Validators.required, Validators.min(1), Validators.max(30)]],
    maxParticipants: [30, [Validators.required, Validators.min(1), Validators.max(30)]],
  });

  //protected service: DemoService | null = null;
  protected infoMessage = '';
  protected errorMessage = '';

  ngOnInit(): void {
    // const serviceId = Number(this.route.snapshot.paramMap.get('id'));
    // //const service = DEMO_SERVICES.find((item) => item.id === serviceId);
    // const user = this.userService.loggedInUser.getValue();
    //
    // if (!service) {
    //   this.errorMessage = 'A megadott szolgáltatás nem található a bemutató adatok között.';
    //   return;
    // }
    //
    // if (!user.isAdmin() && (!user.isServicer() || service.servicerId !== 101)) {
    //   this.errorMessage = 'Ehhez a szolgáltatáshoz nincs módosítási jogosultságod.';
    //   return;
    // }
    //
    // this.service = service;
    // this.form.setValue({
    //   name: service.name,
    //   description: service.description,
    //   price: service.price,
    //   minParticipants: service.minParticipants,
    //   maxParticipants: service.maxParticipants,
    // });
  }

  protected save(): void {
  //   this.infoMessage = '';
  //   this.errorMessage = '';
  //
  //   if (!this.service) {
  //     this.errorMessage = 'A szolgáltatás nem tölthető be, ezért nem módosítható.';
  //     return;
  //   }
  //
  //   if (this.form.invalid) {
  //     this.form.markAllAsTouched();
  //     return;
  //   }
  //
  //   const values = this.form.getRawValue();
  //   if (values.minParticipants > values.maxParticipants) {
  //     this.errorMessage = 'A minimális résztvevői szám nem lehet nagyobb a maximálisnál.';
  //     return;
  //   }
  //
  //   Object.assign(this.service, values);
  //   this.form.markAsPristine();
  //   this.infoMessage =
  //     'A módosítás csak a böngésző aktuális munkamenetében, bemutató adatként lett alkalmazva; backend mentés nem történt.';
   }
}
