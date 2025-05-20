import { api } from './api';

export interface ClassroomStatistics {
  avg_active_days_per_month: number;
  improvement_trends: {
    declining_students: number;
    improving_students: number;
    steady_students: number;
  };
  most_challenging_topics: Array<{
    avg_score: number;
    subject: string;
    topic: string;
  }>;
  needs_improvement: Array<{
    avg_score: number;
    id: number;
    name: string;
  }>;
  top_performing_students: Array<{
    avg_score: number;
    id: number;
    name: string;
  }>;
  total_students: number;
}

const dashboardService = {
  getClassroomStatistics: async (): Promise<ClassroomStatistics> => {
    return api.get('/teacher/classroom-statistics');
  },
};

export default dashboardService;
