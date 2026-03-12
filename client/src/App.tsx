import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Building2,
  Users,
  ClipboardCheck,
  LogOut,
  Star,
  TrendingUp,
  Award,
  Calendar,
  Search,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

// Types
interface BoardMember {
  id: string;
  name: string;
  position: string;
  department: string;
  email: string;
  joinDate: string;
  status: "active" | "pending" | "evaluated";
  overallScore?: number;
}

// Types for future API integration - can be extended when connecting to real backend

// Mock Data
const mockBoardMembers: BoardMember[] = [
  {
    id: "1",
    name: "Dr. Sarah Johnson",
    position: "Chairperson",
    department: "Executive",
    email: "sarah.johnson@codecampus.com",
    joinDate: "2020-01-15",
    status: "evaluated",
    overallScore: 92,
  },
  {
    id: "2",
    name: "Prof. Michael Chen",
    position: "Vice Chair",
    department: "Academic Affairs",
    email: "michael.chen@codecampus.com",
    joinDate: "2020-03-20",
    status: "pending",
  },
  {
    id: "3",
    name: "Dr. Emily Rodriguez",
    position: "Board Member",
    department: "Student Success",
    email: "emily.rodriguez@codecampus.com",
    joinDate: "2021-06-10",
    status: "active",
  },
  {
    id: "4",
    name: "Mr. David Park",
    position: "Board Member",
    department: "Industry Relations",
    email: "david.park@codecampus.com",
    joinDate: "2021-09-05",
    status: "evaluated",
    overallScore: 88,
  },
  {
    id: "5",
    name: "Ms. Lisa Thompson",
    position: "Treasurer",
    department: "Finance",
    email: "lisa.thompson@codecampus.com",
    joinDate: "2019-11-12",
    status: "active",
  },
];

// Login Component
function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Code Campus</CardTitle>
          <CardDescription>
            Board Member Appraisal System
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@codecampus.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full">
              Sign In
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

// Dashboard Component
function Dashboard({
  onLogout,
  onEvaluate,
}: {
  onLogout: () => void;
  onEvaluate: (member: BoardMember) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredMembers = mockBoardMembers.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || member.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: mockBoardMembers.length,
    evaluated: mockBoardMembers.filter((m) => m.status === "evaluated").length,
    pending: mockBoardMembers.filter((m) => m.status === "pending").length,
    active: mockBoardMembers.filter((m) => m.status === "active").length,
    averageScore:
      mockBoardMembers
        .filter((m) => m.overallScore)
        .reduce((acc, m) => acc + (m.overallScore || 0), 0) /
      mockBoardMembers.filter((m) => m.overallScore).length || 0,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "evaluated":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Evaluated
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary">
            <Calendar className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "active":
        return (
          <Badge variant="outline" className="text-blue-600 border-blue-600">
            <TrendingUp className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">Code Campus</h1>
              <p className="text-xs text-muted-foreground">
                Board Appraisal System
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium">Admin User</p>
              <p className="text-xs text-muted-foreground">
                administrator@codecampus.com
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={onLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Total Members
                  </p>
                  <p className="text-3xl font-bold">{stats.total}</p>
                </div>
                <div className="bg-primary/10 p-3 rounded-full">
                  <Users className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Evaluated</p>
                  <p className="text-3xl font-bold text-green-600">
                    {stats.evaluated}
                  </p>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <ClipboardCheck className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {stats.pending + stats.active}
                  </p>
                </div>
                <div className="bg-orange-100 p-3 rounded-full">
                  <Calendar className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg. Score</p>
                  <p className="text-3xl font-bold">
                    {stats.averageScore.toFixed(1)}%
                  </p>
                </div>
                <div className="bg-yellow-100 p-3 rounded-full">
                  <Award className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Board Members Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Board Members</CardTitle>
                <CardDescription>
                  Manage and evaluate board member performance
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search members..."
                    className="pl-9 w-64"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="evaluated">Evaluated</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{member.position}</TableCell>
                    <TableCell>{member.department}</TableCell>
                    <TableCell>{getStatusBadge(member.status)}</TableCell>
                    <TableCell>
                      {member.overallScore ? (
                        <div className="flex items-center gap-2">
                          <Progress
                            value={member.overallScore}
                            className="w-20 h-2"
                          />
                          <span className="text-sm font-medium">
                            {member.overallScore}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Not evaluated
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        onClick={() => onEvaluate(member)}
                        variant={
                          member.status === "evaluated" ? "outline" : "default"
                        }
                      >
                        {member.status === "evaluated"
                          ? "View"
                          : "Evaluate"}
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

// Evaluation Form Component
function EvaluationForm({
  member,
  onBack,
}: {
  member: BoardMember;
  onBack: () => void;
}) {
  const [evaluation, setEvaluation] = useState({
    leadership: 0,
    communication: 0,
    strategicThinking: 0,
    decisionMaking: 0,
    collaboration: 0,
    comments: "",
  });

  const criteria = [
    { key: "leadership", label: "Leadership Skills", description: "Ability to lead and inspire others" },
    { key: "communication", label: "Communication", description: "Clear and effective communication" },
    { key: "strategicThinking", label: "Strategic Thinking", description: "Long-term vision and planning" },
    { key: "decisionMaking", label: "Decision Making", description: "Quality and timeliness of decisions" },
    { key: "collaboration", label: "Collaboration", description: "Teamwork and cooperation" },
  ];

  const overallScore = Math.round(
    (evaluation.leadership +
      evaluation.communication +
      evaluation.strategicThinking +
      evaluation.decisionMaking +
      evaluation.collaboration) /
      5
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Evaluation submitted for ${member.name}! Overall Score: ${overallScore}%`);
    onBack();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">Code Campus</h1>
              <p className="text-xs text-muted-foreground">
                Board Appraisal System
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onBack}>
            Back to Dashboard
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Member Info Card */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary">
                    {member.name.charAt(0)}
                  </span>
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold">{member.name}</h2>
                  <p className="text-muted-foreground">
                    {member.position} • {member.department}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {member.email}
                  </p>
                </div>
                {member.overallScore && (
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Current Score</p>
                    <p className={`text-3xl font-bold ${getScoreColor(member.overallScore)}`}>
                      {member.overallScore}%
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Evaluation Form */}
          <form onSubmit={handleSubmit}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Performance Evaluation
                </CardTitle>
                <CardDescription>
                  Rate the board member across key performance criteria (1-100)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {criteria.map((criterion) => (
                  <div key={criterion.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">
                          {criterion.label}
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          {criterion.description}
                        </p>
                      </div>
                      <span
                        className={`text-2xl font-bold ${getScoreColor(
                          evaluation[criterion.key as keyof typeof evaluation] as number
                        )}`}
                      >
                        {evaluation[criterion.key as keyof typeof evaluation] || 0}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={evaluation[criterion.key as keyof typeof evaluation] as number}
                      onChange={(e) =>
                        setEvaluation({
                          ...evaluation,
                          [criterion.key]: parseInt(e.target.value),
                        })
                      }
                      className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                    <Progress
                      value={evaluation[criterion.key as keyof typeof evaluation] as number}
                      className="h-2"
                    />
                  </div>
                ))}

                <div className="pt-6 border-t">
                  <div className="flex items-center justify-between mb-4">
                    <Label className="text-lg font-semibold">
                      Overall Score
                    </Label>
                    <span
                      className={`text-3xl font-bold ${getScoreColor(
                        overallScore
                      )}`}
                    >
                      {overallScore}%
                    </span>
                  </div>
                  <Progress value={overallScore} className="h-3" />
                </div>

                <div className="space-y-2 pt-4">
                  <Label htmlFor="comments" className="text-base font-medium">
                    Additional Comments
                  </Label>
                  <Textarea
                    id="comments"
                    placeholder="Enter your detailed feedback and observations..."
                    value={evaluation.comments}
                    onChange={(e) =>
                      setEvaluation({ ...evaluation, comments: e.target.value })
                    }
                    rows={4}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex gap-4">
                <Button type="button" variant="outline" className="flex-1" onClick={onBack}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Submit Evaluation
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>
      </main>
    </div>
  );
}

// Main App Component
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedMember, setSelectedMember] = useState<BoardMember | null>(null);

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  if (selectedMember) {
    return (
      <EvaluationForm
        member={selectedMember}
        onBack={() => setSelectedMember(null)}
      />
    );
  }

  return (
    <Dashboard
      onLogout={() => setIsLoggedIn(false)}
      onEvaluate={setSelectedMember}
    />
  );
}

export default App;
