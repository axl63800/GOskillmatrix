import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface DashboardStats {
  teamCount: number;
  skillCount: number;
  skillGapCount: number;
  totalMembers: number;
  activeTeamsPercentage: number;
  skillsProgress: number;
  gapSeverity: string;
  averageSkillLevel: string;
  isLoading: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardStateService {
  private initialStats: DashboardStats = {
    teamCount: 0,
    skillCount: 0,
    skillGapCount: 0,
    totalMembers: 0,
    activeTeamsPercentage: 0,
    skillsProgress: Math.round(Math.random() * 30 + 70), // Generate once
    gapSeverity: 'Low',
    averageSkillLevel: `${Math.round(Math.random() * 2 + 3)}/5`, // Generate once
    isLoading: true
  };

  private statsSubject = new BehaviorSubject<DashboardStats>(this.initialStats);
  public stats$ = this.statsSubject.asObservable();

  updateStats(partialStats: Partial<DashboardStats>): void {
    const currentStats = this.statsSubject.value;
    const updatedStats = { ...currentStats, ...partialStats };
    
    // Update calculated values when relevant data changes
    if (partialStats.teamCount !== undefined) {
      updatedStats.activeTeamsPercentage = Math.round(
        (updatedStats.teamCount / Math.max(updatedStats.teamCount, 1)) * 100
      );
    }
    
    if (partialStats.skillGapCount !== undefined) {
      updatedStats.gapSeverity = this.calculateGapSeverity(updatedStats.skillGapCount);
    }
    
    this.statsSubject.next(updatedStats);
  }

  private calculateGapSeverity(gapCount: number): string {
    if (gapCount <= 2) return 'Low';
    if (gapCount <= 5) return 'Medium';
    return 'High';
  }

  getCurrentStats(): DashboardStats {
    return this.statsSubject.value;
  }

  resetStats(): void {
    this.statsSubject.next({ ...this.initialStats });
  }
}
