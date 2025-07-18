import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Job, ApiResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private readonly API_URL = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Jobs CRUD
  getJobs(): Observable<ApiResponse<Job[]>> {
    return this.http.get<ApiResponse<Job[]>>(`${this.API_URL}/jobs`);
  }

  getJob(id: number): Observable<Job> {
    return this.http.get<Job>(`${this.API_URL}/jobs/${id}`);
  }

  createJob(job: Partial<Job> | any): Observable<Job> {
    return this.http.post<Job>(`${this.API_URL}/jobs`, job);
  }

  updateJob(id: number, job: Partial<Job> | any): Observable<Job> {
    return this.http.put<Job>(`${this.API_URL}/jobs/${id}`, job);
  }

  deleteJob(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/jobs/${id}`);
  }

  updateMyJob(jobId: number | null): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/users/me/job`, { jobId });
  }
}
