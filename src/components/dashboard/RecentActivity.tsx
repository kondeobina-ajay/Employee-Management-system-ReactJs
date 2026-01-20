import { UserPlus, UserMinus, Edit, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

const activities = [
  {
    id: 1,
    type: 'hire',
    message: 'Robert Martinez joined as Frontend Developer',
    time: '2 hours ago',
    icon: UserPlus,
    color: 'text-success bg-success/10',
  },
  {
    id: 2,
    type: 'update',
    message: 'Sarah Johnson promoted to Senior Engineer',
    time: '5 hours ago',
    icon: Edit,
    color: 'text-primary bg-primary/10',
  },
  {
    id: 3,
    type: 'leave',
    message: 'Amanda Taylor started maternity leave',
    time: '1 day ago',
    icon: Clock,
    color: 'text-warning bg-warning/10',
  },
  {
    id: 4,
    type: 'departure',
    message: 'Lisa Anderson left the company',
    time: '3 days ago',
    icon: UserMinus,
    color: 'text-destructive bg-destructive/10',
  },
];

export function RecentActivity() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card">
      <h3 className="mb-4 text-lg font-semibold text-foreground">
        Recent Activity
      </h3>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-muted/50"
          >
            <div className={cn('rounded-full p-2', activity.color)}>
              <activity.icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">
                {activity.message}
              </p>
              <p className="text-xs text-muted-foreground">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
