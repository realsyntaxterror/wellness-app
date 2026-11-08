import {Component, inject} from '@angular/core';
import {FormsModule} from "@angular/forms";
import {ServiceService} from "../../../services/service.service";

@Component({
  imports: [
    FormsModule,
  ],
  selector: 'app-adminpage',
  styleUrl: './adminpage.component.scss',
  templateUrl: './adminpage.component.html',
})
export class AdminpageComponent {

  private serviceService = inject(ServiceService);

  protected message: string = '';

  protected form = {
    name: '',
    description: '',
    price: 0,
    minParticipants: 1,
    maxParticipants: 30
  };

  save(): void {
    this.serviceService.createService(this.form).subscribe({
      next: () =>{
        this.message = 'Service successfully created!';
      },
      error: () =>{
        this.message = 'Failed to create service!';
      }
    });
  }
}
