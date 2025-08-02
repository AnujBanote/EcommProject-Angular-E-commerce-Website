import { Injectable } from '@angular/core';
import { signUp, Login } from '../data-type';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private baseUrl = 'http://localhost:3000/users';

  constructor(private http: HttpClient) {}

 
  userSignUp(user: signUp): Observable<signUp> {
    return this.http.post<signUp>(this.baseUrl, user);
  }

  
  userLogin(data: Login): Observable<signUp[]> {
    const query = `?email=${encodeURIComponent(data.email)}&password=${encodeURIComponent(data.password)}`;
    return this.http.get<signUp[]>(`${this.baseUrl}${query}`);
  }
}
