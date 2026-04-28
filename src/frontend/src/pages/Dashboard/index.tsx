import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowUpRight,
  Bell,
  CheckSquare,
  ClipboardCheck,
  GitBranch,
  Target,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRecentActivity } from "../../api/activity";
import { useContacts } from "../../api/contacts";
import { useLeads } from "../../api/leads";
import { useTasks } from "../../api/tasks";
import { StatusBadge } from "../../components/CrmStatusBadge";
import { useRole } from "../../hooks/useRole";
import {
  getLeadStatusLabel,
  getTaskPriorityLabel,
  getTaskStatusLabel,
} from "../../types";

// ─── Lead trend chart data (last 30 days mock) ───────────────────────────────
const trendData = [
  { date: "Oct 1", newLeads: 35, converted: 8 },
  { date: "Oct 4", newLeads: 78, converted: 15 },
  { date: "Oct 7", newLeads: 55, converted: 12 },
  { date: "Oct 9", newLeads: 100, converted: 20 },
  { date: "Oct 12", newLeads: 65, converted: 14 },
  { date: "Oct 15", newLeads: 155, converted: 28 },
  { date: "Oct 18", newLeads: 140, converted: 30 },
  { date: "Oct 21", newLeads: 145, converted: 32 },
  { date: "Oct 23", newLeads: 140, converted: 35 },
  { date: "Oct 26", newLeads: 190, converted: 42 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function timeAgo(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  const diff = Date.now() - ms;
  const min = Math.floor(diff / 60000);
  if (min < 60) return `${min} min ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  return `${Math.floor(hr / 24)} days ago`;
}

function ActivityIcon({
  entityType,
}: { entityType: { lead?: null; contact?: null; task?: null } }) {
  if ("task" in entityType)
    return (
      <div className="w-7 h-7 rounded-full bg-chart-4/15 flex items-center justify-center shrink-0">
        <ClipboardCheck className="w-3.5 h-3.5 text-chart-4" />
      </div>
    );
  if ("contact" in entityType)
    return (
      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
        <Users className="w-3.5 h-3.5 text-primary" />
      </div>
    );
  return (
    <div className="w-7 h-7 rounded-full bg-accent/15 flex items-center justify-center shrink-0">
      <GitBranch className="w-3.5 h-3.5 text-accent" />
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  iconBg,
  iconColor,
  trend,
  trendLabel,
  ocid,
  loading,
}: {
  title: string;
  value: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  trend?: string;
  trendLabel?: string;
  ocid: string;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <Card className="shadow-subtle" data-ocid={`${ocid}.loading_state`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="w-12 h-12 rounded-xl" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      data-ocid={ocid}
      className="shadow-subtle hover:shadow-elevated transition-smooth group"
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-display font-bold text-foreground mt-1 tracking-tight">
              {value}
            </p>
            {trend ? (
              <div className="flex items-center gap-1 mt-1.5">
                <ArrowUpRight className="w-3.5 h-3.5 text-chart-4 shrink-0" />
                <span className="text-xs font-semibold text-chart-4">
                  {trend}
                </span>
                <span className="text-xs text-muted-foreground">
                  {trendLabel ?? "vs last month"}
                </span>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground mt-1.5">{sub}</p>
            )}
          </div>
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg} transition-smooth group-hover:scale-110`}
          >
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Lead Status Breakdown ────────────────────────────────────────────────────
const STATUS_ORDER = [
  "new_",
  "contacted",
  "qualified",
  "negotiating",
  "closedWon",
  "closedLost",
] as const;
const STATUS_COLORS: Record<string, string> = {
  new_: "bg-primary",
  contacted: "bg-accent",
  qualified: "bg-chart-3",
  negotiating: "bg-chart-5",
  closedWon: "bg-chart-4",
  closedLost: "bg-destructive",
};
const STATUS_LABELS: Record<string, string> = {
  new_: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  negotiating: "Negotiating",
  closedWon: "Won",
  closedLost: "Lost",
};

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-elevated text-xs">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: <span className="font-bold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const { data: leads = [], isLoading: leadsLoading } = useLeads();
  const { data: contacts = [], isLoading: contactsLoading } = useContacts();
  const { data: tasks = [], isLoading: tasksLoading } = useTasks();
  const { data: activity = [], isLoading: activityLoading } =
    useRecentActivity(5);
  const { isAdmin } = useRole();

  const isLoading = leadsLoading || contactsLoading || tasksLoading;

  const activeTasks = tasks.filter((t) => !("completed" in t.status)).length;
  const completedTasks = tasks.filter((t) => "completed" in t.status).length;
  const completionRate =
    tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const overdueTasks = tasks.filter((t) => {
    if ("completed" in t.status) return false;
    return Number(t.dueDate) / 1_000_000 < Date.now();
  }).length;

  // Lead status breakdown
  const statusCounts = STATUS_ORDER.reduce<Record<string, number>>(
    (acc, key) => {
      acc[key] = leads.filter((l) => key in l.status).length;
      return acc;
    },
    {},
  );

  return (
    <div className="space-y-6" data-ocid="dashboard.page">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Welcome Back, Alex!
          </h1>
          <p className="text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Bell className="w-4 h-4" />
          <span className="text-sm">
            {overdueTasks > 0
              ? `${overdueTasks} overdue task${overdueTasks > 1 ? "s" : ""}`
              : "All tasks on track"}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        data-ocid="dashboard.stats.panel"
      >
        <StatCard
          title="Total Leads"
          value={isLoading ? "—" : leads.length.toLocaleString()}
          sub={`${leads.filter((l) => "new_" in l.status).length} new this week`}
          icon={TrendingUp}
          iconBg="bg-primary/10"
          iconColor="text-primary"
          trend="+12.5%"
          ocid="dashboard.total_leads.card"
          loading={isLoading}
        />
        <StatCard
          title="Total Contacts"
          value={isLoading ? "—" : contacts.length.toLocaleString()}
          sub="Active contacts"
          icon={Users}
          iconBg="bg-chart-3/10"
          iconColor="text-chart-3"
          trend="+8.2%"
          ocid="dashboard.contacts.card"
          loading={isLoading}
        />
        <StatCard
          title="Active Tasks"
          value={isLoading ? "—" : activeTasks.toString()}
          sub={overdueTasks > 0 ? `${overdueTasks} overdue` : "All on track"}
          icon={CheckSquare}
          iconBg="bg-accent/10"
          iconColor="text-accent"
          ocid="dashboard.tasks.card"
          loading={isLoading}
        />
        <StatCard
          title="Completion Rate"
          value={isLoading ? "—" : `${completionRate}%`}
          sub={`${completedTasks} of ${tasks.length} tasks done`}
          icon={Target}
          iconBg="bg-chart-4/10"
          iconColor="text-chart-4"
          trend="+15.8%"
          ocid="dashboard.completion_rate.card"
          loading={isLoading}
        />
      </div>

      {/* Admin card */}
      {isAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Team Members"
            value="12"
            sub="Active this week"
            icon={UserCheck}
            iconBg="bg-chart-5/10"
            iconColor="text-chart-5"
            ocid="dashboard.team_members.card"
            loading={false}
          />
        </div>
      )}

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Lead Acquisition Chart */}
        <Card
          className="xl:col-span-2 shadow-subtle"
          data-ocid="dashboard.chart.card"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Lead Acquisition Trends (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 pb-4">
            {isLoading ? (
              <div
                className="h-64 flex items-center justify-center"
                data-ocid="dashboard.chart.loading_state"
              >
                <Skeleton className="w-full h-full rounded-lg" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart
                  data={trendData}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="newLeadsGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="oklch(var(--primary))"
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="95%"
                        stopColor="oklch(var(--primary))"
                        stopOpacity={0}
                      />
                    </linearGradient>
                    <linearGradient
                      id="convertedGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="oklch(var(--accent))"
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="95%"
                        stopColor="oklch(var(--accent))"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(var(--border))"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{
                      fontSize: 11,
                      fill: "oklch(var(--muted-foreground))",
                    }}
                    axisLine={false}
                    tickLine={false}
                    interval={1}
                  />
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: "oklch(var(--muted-foreground))",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={(val) => (
                      <span
                        style={{
                          fontSize: 12,
                          color: "oklch(var(--foreground))",
                        }}
                      >
                        {val}
                      </span>
                    )}
                  />
                  <Area
                    type="monotone"
                    dataKey="newLeads"
                    name="New Leads"
                    stroke="oklch(var(--primary))"
                    strokeWidth={2.5}
                    fill="url(#newLeadsGrad)"
                    dot={{
                      r: 3,
                      fill: "oklch(var(--primary))",
                      strokeWidth: 0,
                    }}
                    activeDot={{ r: 5 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="converted"
                    name="Converted Leads"
                    stroke="oklch(var(--accent))"
                    strokeWidth={2.5}
                    fill="url(#convertedGrad)"
                    dot={{ r: 3, fill: "oklch(var(--accent))", strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity Feed */}
        <Card className="shadow-subtle" data-ocid="dashboard.activity.card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div
                className="space-y-4"
                data-ocid="dashboard.activity.loading_state"
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="w-7 h-7 rounded-full shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-full" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activity.length === 0 ? (
              <div
                className="text-center py-8"
                data-ocid="dashboard.activity.empty_state"
              >
                <Bell className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                <p className="text-sm text-muted-foreground">
                  No recent activity
                </p>
              </div>
            ) : (
              <div className="space-y-4" data-ocid="dashboard.activity.list">
                {activity.map((record, i) => (
                  <div
                    key={record.id.toString()}
                    data-ocid={`dashboard.activity.item.${i + 1}`}
                    className="flex gap-3 items-start"
                  >
                    <ActivityIcon entityType={record.entityType} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground leading-snug">
                        {record.action}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {timeAgo(record.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom row: Lead status breakdown + Upcoming Tasks */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Leads by Status */}
        <Card
          className="shadow-subtle"
          data-ocid="dashboard.leads_breakdown.card"
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Leads by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div
                className="space-y-3"
                data-ocid="dashboard.leads_breakdown.loading_state"
              >
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between">
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="h-3.5 w-8" />
                    </div>
                    <Skeleton className="h-2 w-full rounded-full" />
                  </div>
                ))}
              </div>
            ) : leads.length === 0 ? (
              <div
                className="text-center py-8"
                data-ocid="dashboard.leads_breakdown.empty_state"
              >
                <TrendingUp className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                <p className="text-sm text-muted-foreground">No leads yet</p>
              </div>
            ) : (
              <div
                className="space-y-3"
                data-ocid="dashboard.leads_breakdown.list"
              >
                {STATUS_ORDER.map((key) => {
                  const count = statusCounts[key] ?? 0;
                  const pct =
                    leads.length > 0
                      ? Math.round((count / leads.length) * 100)
                      : 0;
                  return (
                    <div
                      key={key}
                      data-ocid={`dashboard.leads_breakdown.${key}`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-medium text-foreground">
                          {STATUS_LABELS[key]}
                        </span>
                        <span className="text-xs text-muted-foreground font-medium">
                          {count}{" "}
                          <span className="text-muted-foreground/60">
                            ({pct}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${STATUS_COLORS[key]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Tasks */}
        <Card
          className="xl:col-span-2 shadow-subtle"
          data-ocid="dashboard.tasks_overview.card"
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Upcoming Tasks
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {tasksLoading ? (
              <div
                className="p-6 space-y-3"
                data-ocid="dashboard.tasks_overview.loading_state"
              >
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-14 hidden sm:block" />
                  </div>
                ))}
              </div>
            ) : tasks.filter((t) => !("completed" in t.status)).length === 0 ? (
              <div
                className="text-center py-10 px-6"
                data-ocid="dashboard.tasks_overview.empty_state"
              >
                <CheckSquare className="w-8 h-8 text-chart-4 mx-auto mb-2 opacity-60" />
                <p className="text-sm font-medium text-foreground">
                  All tasks complete!
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Great work keeping the queue clear.
                </p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground">
                      Task
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                      Priority
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                      Due
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tasks
                    .filter((t) => !("completed" in t.status))
                    .slice(0, 4)
                    .map((task, i) => {
                      const statusKey = Object.keys(task.status)[0];
                      const statusVariant =
                        statusKey === "todo"
                          ? "todo"
                          : statusKey === "inProgress"
                            ? "inProgress"
                            : "completed";
                      const priorityKey = Object.keys(task.priority)[0] as
                        | "low"
                        | "medium"
                        | "high";
                      const dueDate = new Date(
                        Number(task.dueDate) / 1_000_000,
                      );
                      const isOverdue =
                        dueDate < new Date() && !("completed" in task.status);
                      return (
                        <tr
                          key={task.id.toString()}
                          data-ocid={`dashboard.tasks.item.${i + 1}`}
                          className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors"
                        >
                          <td className="px-6 py-3.5">
                            <p className="text-sm font-medium text-foreground">
                              {task.title}
                            </p>
                            <p className="text-xs text-muted-foreground truncate max-w-xs hidden md:block">
                              {task.description}
                            </p>
                          </td>
                          <td className="px-6 py-3.5 hidden md:table-cell">
                            <StatusBadge
                              variant={priorityKey}
                              label={getTaskPriorityLabel(task.priority)}
                            />
                          </td>
                          <td className="px-6 py-3.5">
                            <StatusBadge
                              variant={statusVariant}
                              label={getTaskStatusLabel(task.status)}
                            />
                          </td>
                          <td className="px-6 py-3.5 text-right hidden sm:table-cell">
                            <span
                              className={`text-xs font-medium ${isOverdue ? "text-destructive" : "text-muted-foreground"}`}
                            >
                              {dueDate.toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })}
                              {isOverdue && (
                                <span className="ml-1 text-destructive">⚠</span>
                              )}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
