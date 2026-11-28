import { TestBed } from '@angular/core/testing';
import { importProvidersFrom } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { HomePage } from './home.page';

describe('HomePage', () => {
  it('debe crear el formulario de login', async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideHttpClient(), provideRouter([]), importProvidersFrom(IonicModule.forRoot())],
    }).compileComponents();
    const component = TestBed.createComponent(HomePage);
    expect(component.componentInstance).toBeTruthy();
  });
});
